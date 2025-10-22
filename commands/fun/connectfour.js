import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

const activeGames = new Map();

export default {
  data: new SlashCommandBuilder()
    .setName('connectfour')
    .setDescription('Igraj Connect Four sa nekim')
    .addUserOption(option =>
      option.setName('protivnik')
        .setDescription('Korisnik protiv kojeg želiš igrati')
        .setRequired(true)
    ),

  async execute(interaction) {
    const opponent = interaction.options.getUser('protivnik');

    if (opponent.id === interaction.user.id) {
      const embed = errorEmbed('Greška', 'Ne možeš igrati protiv sebe!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (opponent.bot) {
      const embed = errorEmbed('Greška', 'Ne možeš igrati protiv bota!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const gameId = `${interaction.user.id}_${opponent.id}`;
    
    if (activeGames.has(gameId)) {
      const embed = errorEmbed('Greška', 'Već imate aktivnu igru!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const game = {
      player1: interaction.user.id,
      player2: opponent.id,
      board: Array(6).fill(null).map(() => Array(7).fill(null)),
      currentPlayer: interaction.user.id,
      symbol: { [interaction.user.id]: '🔴', [opponent.id]: '🟡' }
    };

    activeGames.set(gameId, game);

    const embed = createEmbed(
      '🔴🟡 Connect Four',
      `${interaction.user} (🔴) vs ${opponent} (🟡)\n\nNa potezu: <@${game.currentPlayer}>`,
      'fun'
    );

    const components = createBoard(game, gameId);
    await interaction.reply({ embeds: [embed], components });

    setTimeout(() => {
      if (activeGames.has(gameId)) {
        activeGames.delete(gameId);
      }
    }, 10 * 60 * 1000);
  },

  async executePrefix(message, args) {
    const embed = errorEmbed(
      'Greška',
      'Connect Four komandu možeš koristiti samo sa slash komandama (`/connectfour`).'
    );
    await message.reply({ embeds: [embed] });
  }
};

function createBoard(game, gameId) {
  const columnRow = new ActionRowBuilder();
  for (let col = 0; col < 7; col++) {
    columnRow.addComponents(
      new ButtonBuilder()
        .setCustomId(`c4_${gameId}_${col}`)
        .setLabel(`${col + 1}`)
        .setStyle(ButtonStyle.Primary)
        .setDisabled(game.board[0][col] !== null)
    );
  }

  let boardDisplay = '';
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      boardDisplay += game.board[row][col] || '⚪';
    }
    boardDisplay += '\n';
  }

  return [columnRow];
}

export function dropPiece(board, column) {
  for (let row = 5; row >= 0; row--) {
    if (board[row][column] === null) {
      return row;
    }
  }
  return -1;
}

export function checkWinner(board) {
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      const piece = board[row][col];
      if (!piece) continue;

      if (col <= 3 && 
          board[row][col + 1] === piece &&
          board[row][col + 2] === piece &&
          board[row][col + 3] === piece) {
        return piece;
      }

      if (row <= 2 && 
          board[row + 1][col] === piece &&
          board[row + 2][col] === piece &&
          board[row + 3][col] === piece) {
        return piece;
      }

      if (row <= 2 && col <= 3 && 
          board[row + 1][col + 1] === piece &&
          board[row + 2][col + 2] === piece &&
          board[row + 3][col + 3] === piece) {
        return piece;
      }

      if (row >= 3 && col <= 3 && 
          board[row - 1][col + 1] === piece &&
          board[row - 2][col + 2] === piece &&
          board[row - 3][col + 3] === piece) {
        return piece;
      }
    }
  }

  const isFull = board.every(row => row.every(cell => cell !== null));
  return isFull ? 'draw' : null;
}

export { activeGames, createBoard };
