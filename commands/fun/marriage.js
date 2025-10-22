import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const marriages = new DataManager('marriages.json');

export default {
  data: new SlashCommandBuilder()
    .setName('marriage')
    .setDescription('Sistem brakova')
    .addSubcommand(subcommand =>
      subcommand
        .setName('propose')
        .setDescription('Zaprosi korisnika')
        .addUserOption(option =>
          option.setName('korisnik')
            .setDescription('Korisnik kojeg želiš zaprositi')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('divorce')
        .setDescription('Razvodi te od partnera')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('check')
        .setDescription('Proverava bračni status korisnika')
        .addUserOption(option =>
          option.setName('korisnik')
            .setDescription('Korisnik čiji status želiš videti (opciono)')
            .setRequired(false)
        )
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const data = marriages.getData() || {};

    if (subcommand === 'propose') {
      const partner = interaction.options.getUser('korisnik');

      if (partner.id === interaction.user.id) {
        const embed = errorEmbed('Greška', 'Ne možeš zaprositi sam sebe!');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (partner.bot) {
        const embed = errorEmbed('Greška', 'Ne možeš zaprositi bota!');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (data[interaction.user.id]) {
        const embed = errorEmbed('Greška', 'Već si u braku!');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (data[partner.id]) {
        const embed = errorEmbed('Greška', `${partner.username} je već u braku!`);
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed(
        '💍 Prosidba',
        `${interaction.user} prosi ${partner}!\n\n${partner}, želiš li se venčati?`,
        'fun'
      );

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId(`marriage_accept_${interaction.user.id}_${partner.id}`)
            .setLabel('Prihvatam 💕')
            .setStyle(ButtonStyle.Success),
          new ButtonBuilder()
            .setCustomId(`marriage_decline_${interaction.user.id}_${partner.id}`)
            .setLabel('Odbijam 💔')
            .setStyle(ButtonStyle.Danger)
        );

      await interaction.reply({ content: `${partner}`, embeds: [embed], components: [row] });
    }

    if (subcommand === 'divorce') {
      if (!data[interaction.user.id]) {
        const embed = errorEmbed('Greška', 'Nisi u braku!');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const partnerId = data[interaction.user.id].partnerId;
      delete data[interaction.user.id];
      delete data[partnerId];
      marriages.saveData(data);

      const embed = successEmbed(
        '💔 Razvod',
        'Razveli ste se. Bilo je lepo dok je trajalo...'
      );
      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'check') {
      const user = interaction.options.getUser('korisnik') || interaction.user;
      const marriage = data[user.id];

      if (!marriage) {
        const embed = errorEmbed(
          'Samac/Samica',
          `${user.username} nije u braku.`
        );
        return await interaction.reply({ embeds: [embed] });
      }

      const partner = await interaction.client.users.fetch(marriage.partnerId);
      const marriageDate = new Date(marriage.date);

      const embed = createEmbed('💕 Bračni Status', '', 'fun');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
      embed.addFields(
        { name: '💑 Partner', value: `${partner}`, inline: true },
        { name: '📅 Datum venčanja', value: `<t:${Math.floor(marriageDate.getTime() / 1000)}:D>`, inline: true },
        { name: '⏰ Zajedno', value: `<t:${Math.floor(marriageDate.getTime() / 1000)}:R>`, inline: true }
      );

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const embed = errorEmbed(
      'Greška',
      'Marriage komandu možeš koristiti samo sa slash komandama (`/marriage propose`).'
    );
    await message.reply({ embeds: [embed] });
  }
};
