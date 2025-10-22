import { trackEditedMessage } from '../commands/general/snipe.js';

export default {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage) {
    if (newMessage.partial) {
      try {
        await newMessage.fetch();
      } catch (error) {
        return;
      }
    }

    trackEditedMessage(oldMessage, newMessage);
  }
};
