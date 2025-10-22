import { trackDeletedMessage } from '../commands/general/snipe.js';

export default {
  name: 'messageDelete',
  async execute(message) {
    trackDeletedMessage(message);
  }
};
