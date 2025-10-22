const { logger } = require('../utils/logger');
const config = require('../config.json');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.guild) return;
    if (!message.content.startsWith(config.prefix)) return;

    const args = message.content.slice(config.prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);

    if (!command) return;

    if (!command.executePrefix) {
      return message.reply('❌ Ova komanda ne podržava prefix format. Koristi slash komandu.');
    }

    try {
      logger.info(`Prefix komanda: ${commandName} od ${message.author.tag} u #${message.channel.name}`);
      await command.executePrefix(message, args);
    } catch (error) {
      logger.error(`Greška pri izvršavanju prefix komande ${commandName}:`, error);
      try {
        await message.reply({ 
          content: '❌ Došlo je do greške pri izvršavanju ove komande.',
          ephemeral: true 
        });
      } catch (e) {
        logger.error('Ne mogu poslati poruku o grešci:', e);
      }
    }
  }
};
