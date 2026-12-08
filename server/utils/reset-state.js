const fs = require('node:fs');
const path = require('node:path');
const { getDefaultDataDir } = require('./runtime-paths');

const RESET_STATE = '.chattransfer-reset-id';
const RESET_PENDING = '.chattransfer-reset-pending';

function readResetId(directory = getDefaultDataDir()) {
  try {
    return fs.readFileSync(path.join(directory, RESET_STATE), 'utf8').trim();
  } catch (error) {
    if (error.code === 'ENOENT') return 'initial';
    throw error;
  }
}

module.exports = { RESET_STATE, RESET_PENDING, readResetId };
