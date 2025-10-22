import { handleVoiceStateUpdate } from '../systems/tempVoice.js';

export default {
  name: 'voiceStateUpdate',
  async execute(oldState, newState, client) {
    await handleVoiceStateUpdate(oldState, newState, client);
  }
};
