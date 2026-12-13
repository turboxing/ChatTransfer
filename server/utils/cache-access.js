const os = require('node:os');
const { isLoopbackAddress } = require('./network');

const proxyHeaders = new Set([
  'forwarded', 'via', 'x-real-ip', 'cf-connecting-ip', 'true-client-ip'
]);
const normalizeAddress = (address = '') => address.toLowerCase().replace(/^::ffff:/, '').split('%')[0];

function canManageCache(req, interfaces = os.networkInterfaces(), env = process.env) {
  if (env.CHATTRANSFER_PUBLIC_URL || /^(1|true)$/i.test(env.CHATTRANSFER_DISABLE_CACHE_ADMIN || '')) return false;
  if (Object.keys(req.headers).some(name => proxyHeaders.has(name) || name.startsWith('x-forwarded-'))) return false;
  if (['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) return false;

  const peer = normalizeAddress(req.socket.remoteAddress);
  const destination = normalizeAddress(req.socket.localAddress);
  const port = req.socket.localPort;
  if (!peer || !destination || !port) return false;
  const localAddresses = new Set(Object.values(interfaces).flat().filter(Boolean)
    .map(entry => normalizeAddress(entry.address)));
  if (!isLoopbackAddress(peer) && !localAddresses.has(peer)) return false;

  const hostname = destination.includes(':') ? `[${destination}]` : destination;
  const defaultPort = req.socket.encrypted ? 443 : 80;
  const allowedNames = isLoopbackAddress(destination) ? ['localhost', hostname] : [hostname];
  const host = req.headers.host?.toLowerCase();
  const allowedHosts = allowedNames.flatMap(name => port === defaultPort ? [name, `${name}:${port}`] : [`${name}:${port}`]);
  if (!allowedHosts.includes(host)) return false;

  const origin = req.headers.origin;
  const protocol = req.socket.encrypted ? 'https' : 'http';
  return origin === undefined || origin === new URL(`${protocol}://${host}`).origin;
}

function requireCacheAccess(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (!canManageCache(req)) {
    return res.status(403).json({ code: -1, message: 'Cache management is only available from the host device.' });
  }
  next();
}

module.exports = { canManageCache, requireCacheAccess };
