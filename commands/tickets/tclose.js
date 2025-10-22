import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('tclose')
    .setDescription('Zatvara ticket')
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog zatvaranja ticketa (opciono)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!interaction.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const reason = interaction.options.getString('razlog') || 'Nije naveden razlog';

    const embed = successEmbed(
      '🔒 Ticket Zatvoren',
      `Ticket je zatvoren.\n**Razlog:** ${reason}\n**Zatvorio:** ${interaction.user}\n\nKanal će biti obrisan za 5 sekundi...`
    );

    await interaction.reply({ embeds: [embed] });

    setTimeout(async () => {
      try {
        await interaction.channel.delete();
      } catch (error) {
        console.error('Greška pri brisanju ticket kanala:', error);
      }
    }, 5000);
  },

  async executePrefix(message, args) {
    if (!message.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await message.reply({ embeds: [embed] });
    }

    const reason = args.join(' ') || 'Nije naveden razlog';

    const embed = successEmbed(
      '🔒 Ticket Zatvoren',
      `Ticket je zatvoren.\n**Razlog:** ${reason}\n**Zatvorio:** ${message.author}\n\nKanal će biti obrisan za 5 sekundi...`
    );

    await message.reply({ embeds: [embed] });

    setTimeout(async () => {
      try {
        await message.channel.delete();
      } catch (error) {
        console.error('Greška pri brisanju ticket kanala:', error);
      }
    }, 5000);
  }
};
