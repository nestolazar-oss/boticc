import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

const activeGames = new Map();

export default {
  data: new SlashCommandBuilder()
    .setName('2048')
    .setDescription('Igraj 2048 puzzle igru'),

  async execute(interaction) {
    if (activeGames.has(interaction.user.id)) {
      const embed = errorEmbed('Greška', 'Već imaš aktivnu 2048 igru!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const game = initGame();
    activeGames.set(interaction.user.id, game);

    const embed = createGameEmbed(game);
    const components = createControls(interaction.user.id);

    await interaction.reply({ embeds: [embed], components });

    setTimeout(() => {
      if (activeGames.has(interaction.user.id)) {
        activeGames.delete(interaction.user.id);
      }
    }, 15 * 60 * 1000);
  },

  async executePrefix(message) {
    if (activeGames.has(message.author.id)) {
      const embed = errorEmbed('Greška', 'Već imaš aktivnu 2048 igru!');
      return await message.reply({ embeds: [embed] });
    }

    const game = initGame();
    activeGames.set(message.author.id, game);

    const embed = createGameEmbed(game);
    const components = createControls(message.author.id);

    await message.reply({ embeds: [embed], components });

    setTimeout(() => {
      if (activeGames.has(message.author.id)) {
        activeGames.delete(message.author.id);
      }
    }, 15 * 60 * 1000);
  }
};

function initGame() {
  const board = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
  
  addRandomTile(board);
  addRandomTile(board);

  return {
    board,
    score: 0,
    gameOver: false
  };
}

function addRandomTile(board) {
  const empty = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board[i][j] === 0) {
        empty.push([i, j]);
      }
    }
  }

  if (empty.length > 0) {
    const [row, col] = empty[Math.floor(Math.random() * empty.length)];
    board[row][col] = Math.random() < 0.9 ? 2 : 4;
  }
}

function createGameEmbed(game) {
  let boardDisplay = '```\n';
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const num = game.board[i][j];
      boardDisplay += num === 0 ? '    .' : String(num).padStart(5, ' ');
    }
    boardDisplay += '\n';
  }
  boardDisplay += '```';

  const embed = createEmbed('🎮 2048', boardDisplay, 'fun');
  embed.addFields(
    { name: '📊 Skor', value: `${game.score}`, inline: true }
  );

  if (game.gameOver) {
    embed.setDescription('**IGRA GOTOVA!**\n\n' + boardDisplay);
    embed.setColor('#f04747');
  }

  return embed;
}

function createControls(userId) {
  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`2048_${userId}_placeholder1`)
        .setLabel('‎')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(true),
      new ButtonBuilder()
        .setCustomId(`2048_${userId}_up`)
        .setLabel('⬆️')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`2048_${userId}_placeholder2`)
        .setLabel('‎')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(true)
    );

  const row2 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`2048_${userId}_left`)
        .setLabel('⬅️')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`2048_${userId}_down`)
        .setLabel('⬇️')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId(`2048_${userId}_right`)
        .setLabel('➡️')
        .setStyle(ButtonStyle.Primary)
    );

  return [row1, row2];
}

export function move(board, direction) {
  let moved = false;
  let score = 0;
  const newBoard = board.map(row => [...row]);

  if (direction === 'up') {
    for (let col = 0; col < 4; col++) {
      const column = [];
      for (let row = 0; row < 4; row++) {
        if (newBoard[row][col] !== 0) {
          column.push(newBoard[row][col]);
        }
      }

      const merged = mergeTiles(column);
      score += merged.score;

      for (let row = 0; row < 4; row++) {
        const newValue = merged.tiles[row] || 0;
        if (newBoard[row][col] !== newValue) {
          moved = true;
        }
        newBoard[row][col] = newValue;
      }
    }
  }

  if (direction === 'down') {
    for (let col = 0; col < 4; col++) {
      const column = [];
      for (let row = 3; row >= 0; row--) {
        if (newBoard[row][col] !== 0) {
          column.push(newBoard[row][col]);
        }
      }

      const merged = mergeTiles(column);
      score += merged.score;

      for (let row = 3; row >= 0; row--) {
        const newValue = merged.tiles[3 - row] || 0;
        if (newBoard[row][col] !== newValue) {
          moved = true;
        }
        newBoard[row][col] = newValue;
      }
    }
  }

  if (direction === 'left') {
    for (let row = 0; row < 4; row++) {
      const rowTiles = newBoard[row].filter(x => x !== 0);
      const merged = mergeTiles(rowTiles);
      score += merged.score;

      for (let col = 0; col < 4; col++) {
        const newValue = merged.tiles[col] || 0;
        if (newBoard[row][col] !== newValue) {
          moved = true;
        }
        newBoard[row][col] = newValue;
      }
    }
  }

  if (direction === 'right') {
    for (let row = 0; row < 4; row++) {
      const rowTiles = newBoard[row].filter(x => x !== 0).reverse();
      const merged = mergeTiles(rowTiles);
      score += merged.score;

      for (let col = 3; col >= 0; col--) {
        const newValue = merged.tiles[3 - col] || 0;
        if (newBoard[row][col] !== newValue) {
          moved = true;
        }
        newBoard[row][col] = newValue;
      }
    }
  }

  return { board: newBoard, moved, score };
}

function mergeTiles(tiles) {
  const result = [];
  let score = 0;
  let i = 0;

  while (i < tiles.length) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      result.push(merged);
      score += merged;
      i += 2;
    } else {
      result.push(tiles[i]);
      i++;
    }
  }

  return { tiles: result, score };
}

export function checkGameOver(board) {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (board[i][j] === 0) return false;
      if (i < 3 && board[i][j] === board[i + 1][j]) return false;
      if (j < 3 && board[i][j] === board[i][j + 1]) return false;
    }
  }
  return true;
}

export { activeGames, createGameEmbed, createControls, addRandomTile };
