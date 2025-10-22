import { createEmbed, successEmbed, errorEmbed } from '../utils/embedBuilder.js';
import DataManager from '../utils/dataManager.js';

const marriages = new DataManager('marriages.json');

export async function handleMarriageButton(interaction) {
  const [action, proposerId, partnerId] = interaction.customId.split('_').slice(1);

  if (interaction.user.id !== partnerId) {
    const embed = errorEmbed('Greška', 'Ova prosidba nije za tebe!');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const data = marriages.getData() || {};

  if (data[proposerId]) {
    const embed = errorEmbed('Greška', 'Osoba koja te je prosila je već u braku!');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (data[partnerId]) {
    const embed = errorEmbed('Greška', 'Već si u braku!');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (action === 'accept') {
    data[proposerId] = {
      partnerId: partnerId,
      date: Date.now()
    };
    data[partnerId] = {
      partnerId: proposerId,
      date: Date.now()
    };
    marriages.saveData(data);

    const embed = successEmbed(
      '💕 Venčanje',
      `<@${proposerId}> i <@${partnerId}> su se venčali! 🎉\n\nSrećan vam zajednički život!`
    );

    await interaction.update({ embeds: [embed], components: [] });
  } else if (action === 'decline') {
    const embed = createEmbed(
      '💔 Prosidba Odbijena',
      `<@${partnerId}> je odbio/la prosidbu od <@${proposerId}>.`,
      'error'
    );

    await interaction.update({ embeds: [embed], components: [] });
  }
}
