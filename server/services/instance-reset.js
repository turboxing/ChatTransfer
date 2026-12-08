const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { createInterface } = require('node:readline/promises');
const { getDefaultDataDir, getDatabaseFile, getTelemetryConfigFile, usesIndependentDatabaseFile } = require('../utils/runtime-paths');
const { getConfigFile, getDefaultCachePath } = require('../config');
const { validateCachePath, isWithin } = require('../utils/cache-path-validation');
const { acquireInstanceLocks, assertUnlocked } = require('../utils/instance-lock');
const { RESET_STATE, RESET_PENDING } = require('../utils/reset-state');

const SIDECARS = ['-wal', '-shm', '-journal'];

function guardedStat(file) {
  const parent = path.dirname(file);
  if (parent !== file) {
    const parentStat = guardedStat(parent);
    if (!parentStat) return null;
    if (!parentStat.isDirectory()) throw new Error(`Expected directory: ${parent}`);
  }
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (stat?.isSymbolicLink()) throw new Error(`Symbolic links are not supported during reset: ${file}`);
  return stat;
}

function safeRoot(directory) {
  const target = path.resolve(directory);
  // Canonicalize platform aliases such as /var on macOS before validating child paths.
  const parent = path.dirname(target);
  const parentExists = fs.existsSync(parent);
  const root = parentExists ? path.join(fs.realpathSync(parent), path.basename(target)) : target;
  if (root === path.parse(root).root || isWithin(root, fs.realpathSync(os.homedir()))) {
    throw new Error(`Unsafe reset directory: ${root}`);
  }
  guardedStat(root);
  return root;
}

function regularFile(file) {
  const stat = guardedStat(file);
  if (stat && (!stat.isFile() || stat.nlink !== 1)) throw new Error(`Expected an unshared regular file: ${file}`);
  return Boolean(stat);
}

function readPaths(defaultCache, configFile, skipped) {
  if (!regularFile(configFile)) return [defaultCache];
  const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  if (!config || Array.isArray(config) || typeof config !== 'object' ||
      Object.keys(config).some(key => key !== 'cachePath')) {
    throw new Error(`Cannot identify ChatTransfer configuration: ${configFile}`);
  }
  const configured = config.cachePath;
  if (!configured || path.resolve(configured) === defaultCache) return [defaultCache];
  const valid = validateCachePath(configured, {
    appRoot: path.resolve(__dirname, '..', '..'),
    configPath: configFile,
    dataRoot: path.dirname(defaultCache)
  });
  if (!valid.valid) {
    skipped.push(`Unsafe configured cache was left untouched: ${JSON.stringify(configured)}`);
    return [defaultCache];
  }
  const custom = safeRoot(valid.path);
  if (!guardedStat(custom) || custom === defaultCache) return [defaultCache];
  return [defaultCache, custom];
}

async function readAttachmentReferences(database) {
  const sqlite = require('sqlite3');
  // SQLite may create WAL bookkeeping files even on a read-only connection.
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'chattransfer-reset-scan-'));
  const copy = path.join(scratch, 'chattransfer.db');
  let db;
  try {
    fs.copyFileSync(database, copy);
    for (const suffix of ['-wal', '-journal']) {
      if (regularFile(database + suffix)) fs.copyFileSync(database + suffix, copy + suffix);
    }
    db = await new Promise((resolve, reject) => {
      const connection = new sqlite.Database(copy, sqlite.OPEN_READWRITE, error => {
        if (error) reject(error);
        else resolve(connection);
      });
    });
    const all = sql => new Promise((resolve, reject) => {
      db.all(sql, (error, rows) => error ? reject(error) : resolve(rows));
    });
    const tables = await all("SELECT name FROM sqlite_master WHERE type = 'table'");
    const names = new Set(tables.map(table => table.name));
    if (!names.has('sessions') || !names.has('messages')) {
      throw new Error(`Not a ChatTransfer history database: ${database}`);
    }
    const rows = await all('SELECT DISTINCT file_path FROM messages WHERE file_path IS NOT NULL');
    if (names.has('file_cleanup_queue')) rows.push(...await all('SELECT file_path FROM file_cleanup_queue'));
    return rows.map(row => row.file_path);
  } finally {
    try {
      if (db) await new Promise((resolve, reject) => db.close(error => error ? reject(error) : resolve()));
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }
}

function addCacheFiles(cache, references, files, skipped) {
  const owned = new Set();
  for (const reference of references) {
    if (typeof reference !== 'string' || !/^files\/\d{13}_[^/\\:\x00-\x1f]+$/.test(reference) ||
        (process.platform === 'win32' && /[. ]$/.test(reference))) {
      skipped.push('An invalid attachment reference was left untouched.');
      continue;
    }
    owned.add(reference.slice('files/'.length));
  }

  for (const subdirectory of ['files', 'tmp']) {
    const directory = path.join(cache, subdirectory);
    const stat = guardedStat(directory);
    if (!stat) continue;
    if (!stat.isDirectory()) throw new Error(`Expected directory: ${directory}`);
    let unverified = 0;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const known = subdirectory === 'files' ? owned.has(entry.name) : /^tmp-\d+-\d{13}$/.test(entry.name);
      if (known && entry.isFile() && regularFile(path.join(directory, entry.name))) {
        files.add(path.join(directory, entry.name));
      } else {
        unverified += 1;
      }
    }
    if (unverified) skipped.push(`${unverified} unverified entries in ${directory} were left untouched.`);
  }
}

async function buildPlan(caches, database, independent, settings, skipped) {
  const files = new Set();
  const databaseFiles = new Set();
  const databases = independent ? [database] : caches.map(cache => path.join(cache, 'history', 'chattransfer.db'));
  const references = new Map();
  for (const db of databases) {
    if (!regularFile(db)) {
      for (const suffix of SIDECARS) {
        if (regularFile(db + suffix)) skipped.push(`SQLite sidecar without a database was left untouched: ${db + suffix}`);
      }
      continue;
    }
    references.set(db, await readAttachmentReferences(db));
    for (const suffix of SIDECARS) {
      if (regularFile(db + suffix)) databaseFiles.add(db + suffix);
    }
    databaseFiles.add(db);
  }
  for (const cache of caches) {
    const db = independent ? database : path.join(cache, 'history', 'chattransfer.db');
    const isActiveCache = cache === caches.at(-1);
    addCacheFiles(cache, !independent || isActiveCache ? references.get(db) || [] : [], files, skipped);
  }
  for (const file of databaseFiles) files.add(file);
  for (const file of settings) {
    if (regularFile(file)) files.add(file);
  }
  return files;
}

async function resetInstance({ dryRun, yes }) {
  const dataDir = safeRoot(getDefaultDataDir());
  const configDir = safeRoot(path.dirname(getConfigFile()));
  const configFile = path.join(configDir, path.basename(getConfigFile()));
  const defaultCache = path.join(dataDir, path.basename(getDefaultCachePath()));
  const database = path.join(dataDir, path.basename(getDatabaseFile()));
  const settings = [
    path.join(configDir, 'telemetry', 'queue.json'),
    path.join(dataDir, 'config', path.basename(getTelemetryConfigFile())),
    configFile
  ];
  const pending = path.join(dataDir, RESET_PENDING);
  const state = path.join(dataDir, RESET_STATE);
  const skipped = [];
  if (!dryRun && !yes && !process.stdin.isTTY) {
    throw new Error('Interactive confirmation required. Use --yes for scripts.');
  }
  let releaseData;
  let releaseCaches;
  try {
    if (dryRun) {
      assertUnlocked(dataDir);
      assertUnlocked(configDir);
    } else {
      releaseData = acquireInstanceLocks([dataDir, configDir]);
    }
    const caches = readPaths(defaultCache, configFile, skipped);
    for (const cache of caches) guardedStat(cache);
    if (dryRun) caches.forEach(assertUnlocked);
    else releaseCaches = acquireInstanceLocks(caches.filter(cache => fs.existsSync(cache)));
    const files = await buildPlan(caches, database, usesIndependentDatabaseFile(), settings, skipped);
    regularFile(pending);
    regularFile(state);

    console.log(`Data directory: ${dataDir}`);
    console.log(`Configuration: ${configFile}`);
    for (const cache of caches) console.log(`Cache directory: ${cache}`);
    for (const file of files) console.log(`Delete: ${JSON.stringify(file)}`);
    for (const warning of skipped) console.log(`Skip: ${warning}`);
    console.log(`Found ${files.size} files to remove.`);
    if (dryRun) return;

    if (!yes) {
      const terminal = createInterface({ input: process.stdin, output: process.stdout });
      try {
        const answer = await terminal.question('Permanently delete all rooms, messages, verified attachments and saved configuration? Type RESET: ');
        if (answer !== 'RESET') {
          console.log('Reset cancelled.');
          return;
        }
      } finally {
        terminal.close();
      }
    }

    // Keep the pending marker until all removals complete. Startup refuses partial resets.
    if (!regularFile(pending)) fs.writeFileSync(pending, randomUUID(), { flag: 'wx' });
    let deleted = 0;
    for (const file of files) {
      try {
        if (regularFile(file)) {
          fs.unlinkSync(file);
          deleted += 1;
        }
      } catch (error) {
        throw new Error(`Reset incomplete after deleting ${deleted} files. Failed at ${file}: ${error.message}`);
      }
    }
    fs.renameSync(pending, state);
    console.log(`Reset complete. Deleted ${deleted} files. Skipped ${skipped.length} entries or groups.`);
  } finally {
    try { releaseCaches?.(); } finally { releaseData?.(); }
  }
}

module.exports = { resetInstance };
