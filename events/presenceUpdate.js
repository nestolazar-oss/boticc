const { checkAdrenalinStatus } = require('../systems/adrenalinSupport');

module.exports = {
  name: 'presenceUpdate',
  async execute(oldPresence, newPresence, client) {
    await checkAdrenalinStatus(oldPresence, newPresence, client);
  }
};
