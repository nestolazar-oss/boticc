import { ActivityType } from 'discord.js';
import { logger } from '../utils/logger.js';

export default {
  name: 'ready',
  once: true,
  async execute(client) {
    logger.success(`✅ Bot je spreman! Prijavljen kao ${client.user.tag}`);
    logger.info(`📊 Serveri: ${client.guilds.cache.size}`);
    logger.info(`👥 Korisnici: ${client.users.cache.size}`);

    client.user.setPresence({
      activities: [{
        name: 'with Discord.js v14',
        type: ActivityType.Playing
      }],
      status: 'online'
    });

    logger.info('🎮 Status bota postavljen');
  }
};
