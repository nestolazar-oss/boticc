const { logger } = require('../utils/logger');
const { handleTempVoiceButton } = require('../systems/tempVoice');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);

      if (!command) {
        logger.warn(`Komanda ${interaction.commandName} nije pronađena!`);
        return;
      }

      try {
        logger.info(`Slash komanda: ${interaction.commandName} od ${interaction.user.tag}`);
        await command.execute(interaction);
      } catch (error) {
        logger.error(`Greška pri izvršavanju komande ${interaction.commandName}:`, error);
        
        const errorMessage = { 
          content: '❌ Došlo je do greške pri izvršavanju ove komande.', 
          ephemeral: true 
        };

        try {
          if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMessage);
          } else {
            await interaction.reply(errorMessage);
          }
        } catch (e) {
          logger.error('Ne mogu poslati poruku o grešci:', e);
        }
      }
    }
    
    else if (interaction.isButton()) {
      if (interaction.customId.startsWith('tempvoice_')) {
        await handleTempVoiceButton(interaction);
      }
    }
    
    else if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'help_category') {
        const helpCommand = client.commands.get('help');
        if (helpCommand && helpCommand.handleSelect) {
          await helpCommand.handleSelect(interaction);
        }
      }
    }
  }
};
