import { successEmbed, errorEmbed } from '../utils/embedBuilder.js';
import { activeGames, createGameEmbed, createButtons, checkGameState } from '../commands/fun/hangman.js';

export async function handleHangmanButton(interaction) {
  const letter = interaction.customId.split('_')[1];
  const game = activeGames.get(interaction.user.id);

  if (!game) {
    return await interaction.reply({ 
      content: 'Nemaš aktivnu igru Vešala!', 
      ephemeral: true 
    });
  }

  if (game.guessed.includes(letter)) {
    return await interaction.reply({ 
      content: 'Već si probao ovo slovo!', 
      ephemeral: true 
    });
  }

  game.guessed.push(letter);

  if (!game.word.includes(letter)) {
    game.wrongGuesses++;
  }

  const gameState = checkGameState(game);

  if (gameState === 'win') {
    activeGames.delete(interaction.user.id);

    const embed = successEmbed(
      '🎉 Pobeda',
      `Čestitamo! Pogodio si reč: **${game.word}**`
    );

    await interaction.update({ embeds: [embed], components: [] });
  } else if (gameState === 'lose') {
    activeGames.delete(interaction.user.id);

    const embed = errorEmbed(
      '😢 Izgubio si',
      `Izgubio si! Reč je bila: **${game.word}**`
    );

    await interaction.update({ embeds: [embed], components: [] });
  } else {
    const embed = createGameEmbed(game);
    const components = createButtons(game);

    await interaction.update({ embeds: [embed], components });
  }
}
