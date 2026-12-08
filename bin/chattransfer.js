#!/usr/bin/env node

process.env.CHATTRANSFER_RUNTIME = process.env.CHATTRANSFER_RUNTIME || 'npm';

const { getHelpText, parseCliArguments, toStartOptions } = require('../server/cli-options');
const pkg = require('../package.json');

async function main() {
  const cliValues = parseCliArguments();

  if (cliValues.help) {
    console.log(getHelpText());
    return;
  }

  if (cliValues.version) {
    console.log(pkg.version);
    return;
  }

  if (cliValues.reset) {
    if (cliValues['data-dir'] !== undefined) {
      if (!cliValues['data-dir'].trim()) throw new Error('--data-dir must not be empty');
      process.env.CHATTRANSFER_DATA_DIR = cliValues['data-dir'];
    }
    const { resetInstance } = require('../server/services/instance-reset');
    await resetInstance({ dryRun: cliValues['dry-run'], yes: cliValues.yes });
    return;
  }

  const { start } = require('../server/index');
  const options = toStartOptions(cliValues);

  if (options.dataDir) {
    process.env.CHATTRANSFER_DATA_DIR = options.dataDir;
  }

  if (options.publicUrl) {
    process.env.CHATTRANSFER_PUBLIC_URL = options.publicUrl;
  }

  const server = await start(options);
  if (!server) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`ChatTransfer: ${error.message}`);
  process.exitCode = 1;
});
