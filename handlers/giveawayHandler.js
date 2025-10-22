import { successEmbed, errorEmbed } from '../utils/embedBuilder.js';
import DataManager from '../utils/dataManager.js';

const giveaways = new DataManager('giveaways.json');

export async function handleGiveawayButton(interaction) {
  const data = giveaways.getData() || {};
  const giveaway = data[interaction.message.id];

  if (!giveaway) {
    const embed = errorEmbed('Greška', 'Ovaj giveaway više ne postoji.');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (giveaway.ended) {
    const embed = errorEmbed('Greška', 'Ovaj giveaway je već završen.');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  if (giveaway.participants.includes(interaction.user.id)) {
    const embed = errorEmbed('Greška', 'Već si prijavljen za ovaj giveaway.');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  giveaway.participants.push(interaction.user.id);
  giveaways.saveData(data);

  const embed = successEmbed(
    '🎉 Uspešno Prijavljen',
    `Prijavljen si za giveaway!\n\nUkupno učesnika: **${giveaway.participants.length}**`
  );

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
