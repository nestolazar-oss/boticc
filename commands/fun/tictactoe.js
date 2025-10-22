import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

const activeGames = new Map();

export default {
  data: new SlashCommandBuilder()
    .setName('tictactoe')
    .setDescription('Igraj X i O sa nekim')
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
      board: Array(9).fill(null),
      currentPlayer: interaction.user.id,
      symbol: { [interaction.user.id]: '❌', [opponent.id]: '⭕' }
    };

    activeGames.set(gameId, game);

    const embed = createEmbed(
      '❌⭕ Iks-Oks',
      `${interaction.user} (❌) vs ${opponent} (⭕)\n\nNa potezu: <@${game.currentPlayer}>`,
      'fun'
    );

    const components = createBoard(game, gameId);
    await interaction.reply({ embeds: [embed], components });

    setTimeout(() => {
      if (activeGames.has(gameId)) {
        activeGames.delete(gameId);
      }
    }, 5 * 60 * 1000);
  },

  async executePrefix(message, args) {
    const embed = errorEmbed(
      'Greška',
      'Tictactoe komandu možeš koristiti samo sa slash komandama (`/tictactoe`).'
    );
    await message.reply({ embeds: [embed] });
  }
};

function createBoard(game, gameId) {
  const rows = [];
  for (let i = 0; i < 3; i++) {
    const row = new ActionRowBuilder();
    for (let j = 0; j < 3; j++) {
      const index = i * 3 + j;
      const cell = game.board[index];
      
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`tictactoe_${gameId}_${index}`)
          .setLabel(cell || '‎')
          .setStyle(cell ? ButtonStyle.Secondary : ButtonStyle.Primary)
          .setDisabled(cell !== null)
      );
    }
    rows.push(row);
  }
  return rows;
}

export function checkWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  if (board.every(cell => cell !== null)) {
    return 'draw';
  }

  return null;
}

export { activeGames, createBoard };
