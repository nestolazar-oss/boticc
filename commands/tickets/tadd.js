import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('tadd')
    .setDescription('Dodaje korisnika u ticket')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojeg želiš dodati u ticket')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!interaction.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const user = interaction.options.getUser('korisnik');

    try {
      await interaction.channel.permissionOverwrites.create(user, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true
      });

      const embed = successEmbed(
        'Korisnik Dodat',
        `${user} je dodat u ticket.`
      );

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom dodavanja korisnika u ticket.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!message.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.tadd <@korisnik>`');
      return await message.reply({ embeds: [embed] });
    }

    const mention = args[0].match(/^<@!?(\d+)>$/);
    if (!mention) {
      const embed = errorEmbed('Greška', 'Molim te označi korisnika.');
      return await message.reply({ embeds: [embed] });
    }

    const userId = mention[1];
    const user = await message.client.users.fetch(userId).catch(() => null);

    if (!user) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
      return await message.reply({ embeds: [embed] });
    }

    try {
      await message.channel.permissionOverwrites.create(user, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true
      });

      const embed = successEmbed(
        'Korisnik Dodat',
        `${user} je dodat u ticket.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom dodavanja korisnika u ticket.');
      await message.reply({ embeds: [embed] });
    }
  }
};
