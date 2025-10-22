import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

const activeGames = new Map();

const words = [
  'TABLA', 'PESMA', 'VRATA', 'SRECE', 'KRAVA', 'MESTO', 'PLAVA',
  'CRVEN', 'ZELENO', 'LAMPA', 'KNJIGA', 'STOLICA', 'PROZOR'
];

export default {
  data: new SlashCommandBuilder()
    .setName('wordle')
    .setDescription('Igraj Wordle')
    .addSubcommand(subcommand =>
      subcommand
        .setName('start')
        .setDescription('Pokreni novu Wordle igru')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('guess')
        .setDescription('Pogađaj reč')
        .addStringOption(option =>
          option.setName('rec')
            .setDescription('Tvoja pretpostavka (5 slova)')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('give')
        .setDescription('Predaj se i vidi rešenje')
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'start') {
      if (activeGames.has(interaction.user.id)) {
        const embed = errorEmbed('Greška', 'Već imaš aktivnu Wordle igru! Koristi `/wordle guess` da pogađaš.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const word = words[Math.floor(Math.random() * words.length)];
      const game = {
        word: word,
        guesses: [],
        maxGuesses: 6,
        won: false
      };

      activeGames.set(interaction.user.id, game);

      const embed = createEmbed(
        '🎮 Wordle',
        `Pogodi reč od ${word.length} slova!\n\nImaš ${game.maxGuesses} pokušaja.\nKoristi \`/wordle guess <reč>\` da pogađaš.\n\n🟩 = Tačno slovo na tačnom mestu\n🟨 = Tačno slovo, pogrešno mesto\n⬜ = Slovo nije u reči`,
        'fun'
      );

      await interaction.reply({ embeds: [embed] });

      setTimeout(() => {
        if (activeGames.has(interaction.user.id)) {
          activeGames.delete(interaction.user.id);
        }
      }, 15 * 60 * 1000);
    }

    if (subcommand === 'guess') {
      const game = activeGames.get(interaction.user.id);

      if (!game) {
        const embed = errorEmbed('Greška', 'Nemaš aktivnu igru. Koristi `/wordle start` da započneš.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (game.won) {
        const embed = errorEmbed('Greška', 'Već si pobedio u ovoj igri!');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const guess = interaction.options.getString('rec').toUpperCase();

      if (guess.length !== game.word.length) {
        const embed = errorEmbed('Greška', `Reč mora imati tačno ${game.word.length} slova.`);
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (!/^[A-ZŠĐČĆŽ]+$/.test(guess)) {
        const embed = errorEmbed('Greška', 'Reč može sadržati samo slova.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const result = checkGuess(game.word, guess);
      game.guesses.push({ guess, result });

      if (guess === game.word) {
        game.won = true;
        const embed = successEmbed(
          '🎉 Pobeda!',
          `Pogodio si reč **${game.word}** za ${game.guesses.length} pokušaja!\n\n${displayGuesses(game)}`
        );
        activeGames.delete(interaction.user.id);
        return await interaction.reply({ embeds: [embed] });
      }

      if (game.guesses.length >= game.maxGuesses) {
        const embed = errorEmbed(
          '😢 Izgubio si!',
          `Reč je bila: **${game.word}**\n\n${displayGuesses(game)}`
        );
        activeGames.delete(interaction.user.id);
        return await interaction.reply({ embeds: [embed] });
      }

      const embed = createEmbed(
        '🎮 Wordle',
        `${displayGuesses(game)}\n\nPreostalo pokušaja: ${game.maxGuesses - game.guesses.length}`,
        'info'
      );

      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'give') {
      const game = activeGames.get(interaction.user.id);

      if (!game) {
        const embed = errorEmbed('Greška', 'Nemaš aktivnu igru.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = errorEmbed(
        '🏳️ Predao si se',
        `Reč je bila: **${game.word}**\n\n${displayGuesses(game)}`
      );
      activeGames.delete(interaction.user.id);
      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const embed = errorEmbed(
      'Greška',
      'Wordle komandu možeš koristiti samo sa slash komandama (`/wordle start`).'
    );
    await message.reply({ embeds: [embed] });
  }
};

function checkGuess(word, guess) {
  const result = [];
  const wordArr = word.split('');
  const guessArr = guess.split('');

  for (let i = 0; i < guessArr.length; i++) {
    if (guessArr[i] === wordArr[i]) {
      result.push('🟩');
      wordArr[i] = null;
    } else if (wordArr.includes(guessArr[i])) {
      result.push('🟨');
    } else {
      result.push('⬜');
    }
  }

  return result;
}

function displayGuesses(game) {
  return game.guesses.map(g => 
    `\`${g.guess}\` ${g.result.join('')}`
  ).join('\n');
}

export { activeGames };
