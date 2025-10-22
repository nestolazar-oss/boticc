import { successEmbed } from '../utils/embedBuilder.js';
import { activeGames, createGameEmbed, createControls, move, addRandomTile, checkGameOver } from '../commands/fun/2048.js';

export async function handle2048Button(interaction) {
  const parts = interaction.customId.split('_');
  const userId = parts[1];
  const direction = parts[2];

  if (interaction.user.id !== userId) {
    return await interaction.reply({ 
      content: 'Ovo nije tvoja igra!', 
      ephemeral: true 
    });
  }

  const game = activeGames.get(userId);

  if (!game) {
    return await interaction.reply({ 
      content: 'Ova igra je istekla ili je već završena.', 
      ephemeral: true 
    });
  }

  if (game.gameOver) {
    return await interaction.reply({ 
      content: 'Igra je već završena!', 
      ephemeral: true 
    });
  }

  if (direction.startsWith('placeholder')) {
    return await interaction.deferUpdate();
  }

  const result = move(game.board, direction);

  if (!result.moved) {
    return await interaction.reply({ 
      content: 'Ne možeš se pomeriti u tom pravcu!', 
      ephemeral: true 
    });
  }

  game.board = result.board;
  game.score += result.score;

  addRandomTile(game.board);

  if (checkGameOver(game.board)) {
    game.gameOver = true;
    activeGames.delete(userId);

    const embed = successEmbed(
      '🎮 Igra Gotova',
      `**Finalni Skor:** ${game.score}\n\nHvala na igranju!`
    );

    await interaction.update({ embeds: [embed], components: [] });
  } else {
    const embed = createGameEmbed(game);
    const components = createControls(userId);

    await interaction.update({ embeds: [embed], components });
  }
}
