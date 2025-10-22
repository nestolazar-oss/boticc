import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

const activeGames = new Map();

const words = [
  'KOMPJUTER', 'DISCORD', 'PROGRAM', 'INTERNET', 'TASTATURA', 'MIŠ',
  'MONITOR', 'SOFTWARE', 'HARDWARE', 'SERVER', 'BAZA', 'KABAL',
  'NETWORK', 'APLIKACIJA', 'SISTEM', 'DEVELOPER', 'ADMINISTRATOR'
];

const hangmanStages = [
  '```\n  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========\n```',
  '```\n  +---+\n  |   |\n  O   |\n      |\n      |\n      |\n=========\n```',
  '```\n  +---+\n  |   |\n  O   |\n  |   |\n      |\n      |\n=========\n```',
  '```\n  +---+\n  |   |\n  O   |\n /|   |\n      |\n      |\n=========\n```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n      |\n=========\n```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n      |\n=========\n```',
  '```\n  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n      |\n=========\n```'
];

export default {
  data: new SlashCommandBuilder()
    .setName('hangman')
    .setDescription('Igraj Vešala'),

  async execute(interaction) {
    if (activeGames.has(interaction.user.id)) {
      const embed = errorEmbed('Greška', 'Već imaš aktivnu igru Vešala!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const word = words[Math.floor(Math.random() * words.length)];
    const game = {
      word: word,
      guessed: [],
      wrongGuesses: 0,
      maxWrong: 6
    };

    activeGames.set(interaction.user.id, game);

    const embed = createGameEmbed(game);
    const components = createButtons(game);

    await interaction.reply({ embeds: [embed], components });

    setTimeout(() => {
      if (activeGames.has(interaction.user.id)) {
        activeGames.delete(interaction.user.id);
      }
    }, 10 * 60 * 1000);
  },

  async executePrefix(message) {
    if (activeGames.has(message.author.id)) {
      const embed = errorEmbed('Greška', 'Već imaš aktivnu igru Vešala!');
      return await message.reply({ embeds: [embed] });
    }

    const word = words[Math.floor(Math.random() * words.length)];
    const game = {
      word: word,
      guessed: [],
      wrongGuesses: 0,
      maxWrong: 6
    };

    activeGames.set(message.author.id, game);

    const embed = createGameEmbed(game);
    const components = createButtons(game);

    await message.reply({ embeds: [embed], components });

    setTimeout(() => {
      if (activeGames.has(message.author.id)) {
        activeGames.delete(message.author.id);
      }
    }, 10 * 60 * 1000);
  }
};

function createGameEmbed(game) {
  const displayWord = game.word
    .split('')
    .map(letter => game.guessed.includes(letter) ? letter : '_')
    .join(' ');

  const embed = createEmbed('🎮 Vešala', '', 'fun');
  embed.addFields(
    { name: 'Reč', value: `\`${displayWord}\``, inline: false },
    { name: 'Pogrešni pokušaji', value: `${game.wrongGuesses}/${game.maxWrong}`, inline: true },
    { name: 'Pogođena slova', value: game.guessed.length > 0 ? game.guessed.join(', ') : 'Nema', inline: true }
  );
  embed.setDescription(hangmanStages[game.wrongGuesses]);

  return embed;
}

function createButtons(game) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const rows = [];

  for (let i = 0; i < 5; i++) {
    const row = new ActionRowBuilder();
    const letters = alphabet.slice(i * 5, (i + 1) * 5);
    
    for (const letter of letters) {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`hangman_${letter}`)
          .setLabel(letter)
          .setStyle(ButtonStyle.Primary)
          .setDisabled(game.guessed.includes(letter))
      );
    }
    
    if (letters.length > 0) {
      rows.push(row);
    }
  }

  return rows;
}

export function checkGameState(game) {
  const displayWord = game.word
    .split('')
    .every(letter => game.guessed.includes(letter));

  if (displayWord) {
    return 'win';
  }

  if (game.wrongGuesses >= game.maxWrong) {
    return 'lose';
  }

  return 'ongoing';
}

export { activeGames, createGameEmbed, createButtons };
