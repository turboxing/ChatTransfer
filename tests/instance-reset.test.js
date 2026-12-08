import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MessageHistoryService } from '../server/services/message-history-service';
import { acquireInstanceLocks } from '../server/utils/instance-lock';
import { syncResetId } from '../frontend/src/composables/use-instance-reset';

const roots = [];
const makeRoot = () => {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'ct-reset-test-'));
  roots.push(root);
  return root;
};
const run = (root, ...args) => {
  const env = { ...process.env, CHATTRANSFER_RUNTIME: 'npm', CHATTRANSFER_DATA_DIR: root };
  delete env.CHATTRANSFER_CONFIG_FILE;
  return spawnSync(process.execPath, ['bin/chattransfer.js', 'reset', ...args], {
    env, encoding: 'utf8', timeout: 10000
  });
};
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

describe('ChatTransfer instance reset', () => {
  it('previews and resets known data while preserving unrelated files', async () => {
    const root = makeRoot();
    const cache = makeRoot();
    const config = path.join(root, 'config.json');
    const db = path.join(root, 'chattransfer.db');
    const attachment = '1765000000000_test.txt';
    const attachedFile = path.join(cache, 'files', attachment);
    const unrelatedFile = path.join(cache, 'files', 'unrelated.txt');
    fs.mkdirSync(path.dirname(attachedFile));
    fs.writeFileSync(config, JSON.stringify({ cachePath: cache }));
    fs.writeFileSync(attachedFile, 'uploaded');
    fs.writeFileSync(unrelatedFile, 'keep');
    fs.mkdirSync(path.join(root, 'telemetry'));
    fs.writeFileSync(path.join(root, 'telemetry', 'host.json'), '{}');
    fs.writeFileSync(path.join(root, 'telemetry', 'queue.json'), '[]');
    fs.mkdirSync(path.join(root, 'config'));
    fs.writeFileSync(path.join(root, 'config', 'local.json'), '{}');
    const history = new MessageHistoryService({ cachePath: cache, databasePath: db });
    await history.init();
    await history.run('INSERT INTO file_cleanup_queue(file_path, created_at) VALUES (?, ?)', [`files/${attachment}`, Date.now()]);
    await history.close();

    expect(run(root, '--dry-run')).toMatchObject({ status: 0, stdout: expect.stringContaining(attachment) });
    expect(run(root)).toMatchObject({ status: 1, stderr: expect.stringContaining('--yes') });
    expect(fs.existsSync(db)).toBe(true);
    expect(fs.existsSync(attachedFile)).toBe(true);

    const release = acquireInstanceLocks([root]);
    try {
      expect(run(root, '--yes')).toMatchObject({ status: 1, stderr: expect.stringContaining('locked') });
    } finally {
      release();
    }

    expect(run(root, '--yes')).toMatchObject({ status: 0, stdout: expect.stringContaining('Reset complete') });
    for (const file of [db, config, attachedFile, path.join(root, 'config/local.json'), path.join(root, 'telemetry/queue.json')]) {
      expect(fs.existsSync(file)).toBe(false);
    }
    expect(fs.readFileSync(unrelatedFile, 'utf8')).toBe('keep');
    expect(fs.existsSync(path.join(root, 'telemetry/host.json'))).toBe(true);
    expect(fs.readFileSync(path.join(root, '.chattransfer-reset-id'), 'utf8')).toMatch(/^[\da-f-]{36}$/);
  });

  it('refuses symlinked cache subdirectories and leaves configuration intact', () => {
    const root = makeRoot();
    const external = makeRoot();
    const config = path.join(root, 'config.json');
    fs.writeFileSync(config, '{"cachePath":null}');
    fs.mkdirSync(path.join(root, 'uploads'));
    fs.writeFileSync(path.join(external, 'tmp-1-1765000000000'), 'keep');
    fs.symlinkSync(external, path.join(root, 'uploads', 'tmp'), 'junction');
    expect(run(root, '--yes')).toMatchObject({ status: 1, stderr: expect.stringContaining('Symbolic links') });
    expect(fs.existsSync(config)).toBe(true);
    expect(fs.existsSync(path.join(external, 'tmp-1-1765000000000'))).toBe(true);
  });

  it('preserves identity and preferences while clearing chat cache after a reset', () => {
    const values = new Map([
      ['im_chat_record:group_chat', 'old'],
      ['im_chat_pin', 'pinned'],
      ['im_chat_room_pins:tester', '["room-a"]'],
      ['im_chat_send_history', 'sent'],
      ['im_chat_nickname', 'my nick'],
      ['im_chat_user_id', 'my id']
    ]);
    const storage = {
      get length() { return values.size; },
      key: index => [...values.keys()][index],
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key)
    };
    expect(syncResetId(storage, 'initial')).toBe(false);
    expect(syncResetId(storage, 'new-reset')).toBe(true);
    expect([...values.keys()]).toEqual(['im_chat_nickname', 'im_chat_user_id', 'chattransfer_reset_id']);
    expect(syncResetId(storage, 'new-reset')).toBe(false);
  });
});
