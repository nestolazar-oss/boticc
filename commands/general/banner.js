import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('banner')
    .setDescription('Prikazuje banner korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiji banner želiš videti (opciono)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('korisnik') || interaction.user;
    
    try {
      const fetchedUser = await user.fetch(true);
      const bannerURL = fetchedUser.bannerURL({ size: 1024, extension: 'png' });

      if (!bannerURL) {
        const embed = errorEmbed(
          'Nema Bannera',
          `${user.username} nema postavljen banner.`
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const accentColor = fetchedUser.hexAccentColor || '#2596be';
      
      const embed = createEmbed(
        `${user.username} - Banner`,
        '',
        'info'
      );
      embed.setImage(bannerURL);
      embed.setColor(accentColor);
      embed.addFields(
        { name: '🔗 Direktan Link', value: `[Klikni ovde](${bannerURL})`, inline: true }
      );

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom preuzimanja banner-a.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    let user = message.author;

    if (args.length > 0) {
      const mention = args[0].match(/^<@!?(\d+)>$/);
      if (mention) {
        const userId = mention[1];
        user = await message.client.users.fetch(userId).catch(() => null);
        if (!user) {
          const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
          return await message.reply({ embeds: [embed] });
        }
      } else {
        const userId = args[0];
        user = await message.client.users.fetch(userId).catch(() => null);
        if (!user) {
          const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
          return await message.reply({ embeds: [embed] });
        }
      }
    }

    try {
      const fetchedUser = await user.fetch(true);
      const bannerURL = fetchedUser.bannerURL({ size: 1024, extension: 'png' });

      if (!bannerURL) {
        const embed = errorEmbed(
          'Nema Bannera',
          `${user.username} nema postavljen banner.`
        );
        return await message.reply({ embeds: [embed] });
      }

      const accentColor = fetchedUser.hexAccentColor || '#2596be';
      
      const embed = createEmbed(
        `${user.username} - Banner`,
        '',
        'info'
      );
      embed.setImage(bannerURL);
      embed.setColor(accentColor);
      embed.addFields(
        { name: '🔗 Direktan Link', value: `[Klikni ovde](${bannerURL})`, inline: true }
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom preuzimanja banner-a.');
      await message.reply({ embeds: [embed] });
    }
  }
};
