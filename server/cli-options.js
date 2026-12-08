const { parseArgs } = require('node:util');

const CLI_OPTIONS = {
  host: { type: 'string' },
  port: { type: 'string' },
  'data-dir': { type: 'string' },
  'public-url': { type: 'string' },
  'room-idle-retention-days': { type: 'string' },
  'public-room-retention-days': { type: 'string' },
  'no-telemetry': { type: 'boolean', default: false },
  'no-browser': { type: 'boolean', default: false },
  version: { type: 'boolean', default: false },
  help: { type: 'boolean', default: false }
};

function parseCliArguments(argv = process.argv.slice(2)) {
  const reset = argv[0] === 'reset';
  const resetOptions = {
    'data-dir': CLI_OPTIONS['data-dir'],
    'dry-run': { type: 'boolean' },
    yes: { type: 'boolean' },
    help: CLI_OPTIONS.help
  };
  try {
    const { values } = parseArgs({
      args: reset ? argv.slice(1) : argv,
      options: reset ? resetOptions : CLI_OPTIONS,
      strict: true,
      allowPositionals: false
    });

    return reset ? { ...values, reset: true } : values;
  } catch (error) {
    throw new Error(error.message);
  }
}

function toStartOptions(cliValues, env = process.env) {
  const { resolveStartOptions } = require('./utils/runtime-options');

  return resolveStartOptions({
    host: cliValues.host,
    port: cliValues.port,
    dataDir: cliValues['data-dir'],
    publicUrl: cliValues['public-url'],
    roomIdleRetentionDays: cliValues['room-idle-retention-days'],
    publicRoomRetentionDays: cliValues['public-room-retention-days'],
    telemetryDisabled: cliValues['no-telemetry'] ? true : undefined,
    openBrowser: cliValues['no-browser'] ? false : undefined
  }, env);
}

function getHelpText() {
  return [
    'ChatTransfer - LAN instant messaging and file transfer',
    '',
    'Usage:',
    '  chattransfer [options]',
    '  chattransfer reset [--data-dir <path>] [--dry-run | --yes]',
    '',
    'Reset requires a stopped instance and permanently removes its history and saved settings.',
    '  --dry-run                 Preview reset without deleting files',
    '  --yes                     Skip interactive reset confirmation',
    '',
    'Options:',
    '  --host <host>              Listen host (default: 0.0.0.0)',
    '  --port <port>              Listen port (default: 55556)',
    '  --data-dir <path>          Runtime data directory',
    '  --public-url <url>         Public URL used by QR codes and links',
    '  --room-idle-retention-days <days>  Delete idle rooms after N days (default: 7, 0 disables)',
    '  --public-room-retention-days <days> Clear Public Transfer Hub messages after N days (default: 7, 0 disables)',
    '  --no-telemetry            Disable anonymous telemetry',
    '  --no-browser               Do not open the local browser',
    '  --version                  Print the version',
    '  --help                     Print this help',
    '',
    'Environment variables:',
    '  CHATTRANSFER_HOST',
    '  CHATTRANSFER_PORT',
    '  CHATTRANSFER_DATA_DIR',
    '  CHATTRANSFER_PUBLIC_URL',
    '  CHATTRANSFER_NO_BROWSER',
    '  CHATTRANSFER_TELEMETRY',
    '  CHATTRANSFER_ROOM_IDLE_RETENTION_DAYS',
    '  CHATTRANSFER_PUBLIC_ROOM_RETENTION_DAYS'
  ].join('\n');
}

module.exports = {
  getHelpText,
  parseCliArguments,
  toStartOptions
};
