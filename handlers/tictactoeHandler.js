import { createEmbed, successEmbed } from '../utils/embedBuilder.js';
import { activeGames, createBoard, checkWinner } from '../commands/fun/tictactoe.js';

export async function handleTicTacToeButton(interaction) {
  const parts = interaction.customId.split('_');
  const gameId = `${parts[1]}_${parts[2]}`;
  const position = parseInt(parts[3]);

  const game = activeGames.get(gameId);

  if (!game) {
    return await interaction.reply({ 
      content: 'Ova igra je istekla ili je već završena.', 
      ephemeral: true 
    });
  }

  if (interaction.user.id !== game.currentPlayer) {
    return await interaction.reply({ 
      content: 'Nije tvoj red!', 
      ephemeral: true 
    });
  }

  game.board[position] = game.symbol[game.currentPlayer];

  const winner = checkWinner(game.board);

  if (winner) {
    activeGames.delete(gameId);

    let embed;
    if (winner === 'draw') {
      embed = createEmbed(
        '❌⭕ Nere\u0161eno',
        `Igra je završena nerešeno!`,
        'info'
      );
    } else {
      const winnerId = Object.keys(game.symbol).find(id => game.symbol[id] === winner);
      embed = successEmbed(
        '🎉 Pobeda',
        `<@${winnerId}> je pobedio!`
      );
    }

    const components = createBoard(game, gameId);
    components.forEach(row => {
      row.components.forEach(button => button.setDisabled(true));
    });

    await interaction.update({ embeds: [embed], components });
  } else {
    game.currentPlayer = game.currentPlayer === game.player1 ? game.player2 : game.player1;

    const embed = createEmbed(
      '❌⭕ Iks-Oks',
      `<@${game.player1}> (❌) vs <@${game.player2}> (⭕)\n\nNa potezu: <@${game.currentPlayer}>`,
      'fun'
    );

    const components = createBoard(game, gameId);
    await interaction.update({ embeds: [embed], components });
  }
}
