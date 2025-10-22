import { createEmbed, successEmbed } from '../utils/embedBuilder.js';
import { activeGames, dropPiece, checkWinner } from '../commands/fun/connectfour.js';

export async function handleConnectFourButton(interaction) {
  const parts = interaction.customId.split('_');
  const gameId = `${parts[1]}_${parts[2]}`;
  const column = parseInt(parts[3]);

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

  const row = dropPiece(game.board, column);

  if (row === -1) {
    return await interaction.reply({ 
      content: 'Ova kolona je puna!', 
      ephemeral: true 
    });
  }

  game.board[row][column] = game.symbol[game.currentPlayer];

  const winner = checkWinner(game.board);

  let boardDisplay = '';
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      boardDisplay += game.board[r][c] || '⚪';
    }
    boardDisplay += '\n';
  }

  if (winner) {
    activeGames.delete(gameId);

    let embed;
    if (winner === 'draw') {
      embed = createEmbed(
        '🔴🟡 Nere\u0161eno',
        boardDisplay + `\nIgra je završena nerešeno!`,
        'info'
      );
    } else {
      const winnerId = Object.keys(game.symbol).find(id => game.symbol[id] === winner);
      embed = successEmbed(
        '🎉 Pobeda',
        boardDisplay + `\n<@${winnerId}> je pobedio!`
      );
    }

    await interaction.update({ embeds: [embed], components: [] });
  } else {
    game.currentPlayer = game.currentPlayer === game.player1 ? game.player2 : game.player1;

    const embed = createEmbed(
      '🔴🟡 Connect Four',
      boardDisplay + `\nNa potezu: <@${game.currentPlayer}>`,
      'fun'
    );

    const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = await import('discord.js');
    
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

    await interaction.update({ embeds: [embed], components: [columnRow] });
  }
}
