import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('trename')
    .setDescription('Preimenuje ticket kanal')
    .addStringOption(option =>
      option.setName('ime')
        .setDescription('Novo ime ticketa')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!interaction.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const newName = interaction.options.getString('ime')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');

    try {
      await interaction.channel.setName(`ticket-${newName}`);

      const embed = successEmbed(
        'Ticket Preimenovan',
        `Ticket je preimenovan u **${newName}**.`
      );

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom preimenovanja ticketa.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!message.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.trename <novo-ime>`');
      return await message.reply({ embeds: [embed] });
    }

    const newName = args.join('-')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');

    try {
      await message.channel.setName(`ticket-${newName}`);

      const embed = successEmbed(
        'Ticket Preimenovan',
        `Ticket je preimenovan u **${newName}**.`
      );

      await message.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom preimenovanja ticketa.');
      await message.reply({ embeds: [embed] });
    }
  }
};
