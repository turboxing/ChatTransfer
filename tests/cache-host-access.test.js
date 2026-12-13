import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { canManageCache } from '../server/utils/cache-access';
import systemRoutes from '../server/routes/system';

const interfaces = {
  ethernet: [{ address: '192.168.1.10' }, { address: '2001:db8::10' }]
};

function check(peer, destination, host, headers = {}, env = {}) {
  return canManageCache({
    socket: { remoteAddress: peer, localAddress: destination, localPort: 55556 },
    headers: { host, ...headers }
  }, interfaces, env);
}

describe('host-only cache management', () => {
  it('allows direct loopback and the host LAN interfaces', () => {
    expect(check('127.0.0.1', '127.0.0.1', 'localhost:55556')).toBe(true);
    expect(check('::1', '::1', '[::1]:55556')).toBe(true);
    expect(check('::ffff:192.168.1.10', '::ffff:192.168.1.10', '192.168.1.10:55556')).toBe(true);
    expect(check('2001:db8::10', '2001:db8::10', '[2001:db8::10]:55556')).toBe(true);
  });

  it('denies other devices, public hosts, proxy requests and foreign origins', () => {
    expect(check('192.168.1.11', '192.168.1.10', '192.168.1.10:55556')).toBe(false);
    expect(check('127.0.0.1', '127.0.0.1', 'chat.example:55556')).toBe(false);
    expect(check('127.0.0.1', '127.0.0.1', 'localhost:55556', { origin: 'http://localhost:8080' })).toBe(false);
    expect(check('127.0.0.1', '127.0.0.1', 'localhost:55556', { origin: 'http://localhost:55556' })).toBe(true);
    expect(check('127.0.0.1', '127.0.0.1', 'localhost:55556', { 'x-forwarded-for': '127.0.0.1' })).toBe(false);
    expect(check('127.0.0.1', '127.0.0.1', 'localhost:55556', {}, { CHATTRANSFER_PUBLIC_URL: 'https://chat.example' })).toBe(false);
    expect(check('127.0.0.1', '127.0.0.1', 'localhost:55556', {}, { CHATTRANSFER_DISABLE_CACHE_ADMIN: '1' })).toBe(false);
  });

  it('gates all cache routes before returning paths or handling their payloads', async () => {
    const app = express();
    app.use(express.json());
    app.use(systemRoutes('/private/test-cache'));

    const local = await request(app).get('/getHomeDir');
    expect(local.status).toBe(200);
    expect(local.headers['cache-control']).toBe('no-store');
    expect(local.body.data).toHaveProperty('uploadsDir');
    expect(local.body.data).not.toHaveProperty('configFile');

    for (const [method, endpoint] of [
      ['get', '/getHomeDir'],
      ['post', '/openCachePath'],
      ['post', '/setCachePath']
    ]) {
      const result = await request(app)[method](endpoint).set('Forwarded', 'for=192.168.1.20');
      expect(result.status).toBe(403);
      expect(result.headers['cache-control']).toBe('no-store');
      expect(result.body).not.toHaveProperty('data');
      expect(result.text).not.toContain('test-cache');
    }
  });
});
