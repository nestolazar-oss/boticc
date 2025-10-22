import { logger } from '../utils/logger.js';
import { handleTempVoiceButton } from '../systems/tempVoice.js';
import { handleTicketButton } from '../handlers/ticketHandler.js';
import { handleGiveawayButton } from '../handlers/giveawayHandler.js';
import { handleSuggestionButton } from '../handlers/suggestionHandler.js';
import { handleMarriageButton } from '../handlers/marriageHandler.js';
import { handleTicTacToeButton } from '../handlers/tictactoeHandler.js';
import { handleConnectFourButton } from '../handlers/connectfourHandler.js';
import { handleHangmanButton } from '../handlers/hangmanHandler.js';
import { handle2048Button } from '../handlers/2048Handler.js';

export default {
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
      try {
        if (interaction.customId.startsWith('tempvoice_')) {
          await handleTempVoiceButton(interaction);
        }
        else if (interaction.customId === 'ticket_open') {
          await handleTicketButton(interaction);
        }
        else if (interaction.customId === 'giveaway_enter') {
          await handleGiveawayButton(interaction);
        }
        else if (interaction.customId.startsWith('suggestion_')) {
          await handleSuggestionButton(interaction);
        }
        else if (interaction.customId.startsWith('marriage_')) {
          await handleMarriageButton(interaction);
        }
        else if (interaction.customId.startsWith('tictactoe_')) {
          await handleTicTacToeButton(interaction);
        }
        else if (interaction.customId.startsWith('c4_')) {
          await handleConnectFourButton(interaction);
        }
        else if (interaction.customId.startsWith('hangman_')) {
          await handleHangmanButton(interaction);
        }
        else if (interaction.customId.startsWith('2048_')) {
          await handle2048Button(interaction);
        }
      } catch (error) {
        logger.error('Greška pri obradi button interakcije:', error);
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
