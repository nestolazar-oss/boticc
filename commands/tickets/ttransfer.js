import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ttransfer')
    .setDescription('Transferuje ticket drugom korisniku')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojem želiš transferovati ticket')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!interaction.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const newOwner = interaction.options.getUser('korisnik');

    if (newOwner.bot) {
      const embed = errorEmbed('Greška', 'Ne možeš transferovati ticket botu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    try {
      await interaction.channel.permissionOverwrites.create(newOwner, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true
      });

      const transferEmbed = createEmbed(
        '🔄 Ticket Transferovan',
        `Ticket je transferovan korisniku ${newOwner}.\n**Transferovao:** ${interaction.user}`,
        'info'
      );

      await interaction.reply({ content: `${newOwner}`, embeds: [transferEmbed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom transfera ticketa.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!message.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.ttransfer <@korisnik>`');
      return await message.reply({ embeds: [embed] });
    }

    const mention = args[0].match(/^<@!?(\d+)>$/);
    if (!mention) {
      const embed = errorEmbed('Greška', 'Molim te označi korisnika.');
      return await message.reply({ embeds: [embed] });
    }

    const userId = mention[1];
    const newOwner = await message.client.users.fetch(userId).catch(() => null);

    if (!newOwner) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
      return await message.reply({ embeds: [embed] });
    }

    if (newOwner.bot) {
      const embed = errorEmbed('Greška', 'Ne možeš transferovati ticket botu.');
      return await message.reply({ embeds: [embed] });
    }

    try {
      await message.channel.permissionOverwrites.create(newOwner, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true
      });

      const transferEmbed = createEmbed(
        '🔄 Ticket Transferovan',
        `Ticket je transferovan korisniku ${newOwner}.\n**Transferovao:** ${message.author}`,
        'info'
      );

      await message.reply({ content: `${newOwner}`, embeds: [transferEmbed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom transfera ticketa.');
      await message.reply({ embeds: [embed] });
    }
  }
};
