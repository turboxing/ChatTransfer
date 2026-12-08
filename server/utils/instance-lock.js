const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash, randomUUID } = require('node:crypto');

const LOCK_NAME = '.chattransfer-lock';
const pidNamespace = process.platform === 'linux'
  ? fs.statSync('/proc/self/ns/pid', { throwIfNoEntry: false })?.ino
  : '';
const lockScope = createHash('sha256')
  .update(`${os.hostname()}:${pidNamespace ?? 'unknown'}`)
  .digest('hex')
  .slice(0, 16);

function lockedError(lock) {
  return new Error(`Instance is locked: ${lock}. Stop the service before resetting. If the lock has no owner, verify all instance processes have exited before removing it.`);
}

function lockStat(lock) {
  return fs.lstatSync(lock, { throwIfNoEntry: false });
}

function assertUnlocked(directory) {
  const lock = path.join(directory, LOCK_NAME);
  if (lockStat(lock)) throw lockedError(lock);
}

function reclaimStaleLock(lock) {
  const stat = lockStat(lock);
  if (!stat?.isDirectory() || stat.isSymbolicLink()) throw lockedError(lock);
  const entries = fs.readdirSync(lock);
  const entry = entries.length === 1 && entries[0].match(/^owner-([a-f0-9]{16})-(\d+)-[a-f0-9-]{36}$/);
  const pid = entry && entry[1] === lockScope && Number(entry[2]);
  if (!Number.isSafeInteger(pid) || pid <= 0) throw lockedError(lock);

  try {
    process.kill(pid, 0);
  } catch (error) {
    if (error.code !== 'ESRCH') throw lockedError(lock);
    // Only the process that removes this exact owner may remove the now-empty lock.
    fs.unlinkSync(path.join(lock, entry[0]));
    fs.rmdirSync(lock);
    return;
  }
  throw lockedError(lock);
}

function acquireInstanceLocks(directories) {
  const held = [];
  const release = () => {
    for (const { lock, owner } of held.splice(0).reverse()) {
      if (owner) fs.unlinkSync(owner);
      fs.rmdirSync(lock);
    }
  };

  try {
    const roots = new Set(directories.map(directory => {
      fs.mkdirSync(directory, { recursive: true });
      return fs.realpathSync(directory);
    }));
    for (const root of [...roots].sort()) {
      const lock = path.join(root, LOCK_NAME);
      try {
        fs.mkdirSync(lock);
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        reclaimStaleLock(lock);
        fs.mkdirSync(lock);
      }
      const item = { lock, owner: null };
      held.push(item);
      const owner = path.join(lock, `owner-${lockScope}-${process.pid}-${randomUUID()}`);
      fs.writeFileSync(owner, '', { flag: 'wx' });
      item.owner = owner;
    }
  } catch (error) {
    release();
    throw error;
  }

  return release;
}

module.exports = { acquireInstanceLocks, assertUnlocked };
