import { checkAdrenalinStatus } from '../systems/adrenalinSupport.js';

export default {
  name: 'presenceUpdate',
  async execute(oldPresence, newPresence, client) {
    await checkAdrenalinStatus(oldPresence, newPresence, client);
  }
};
