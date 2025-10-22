import { ChannelType, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../utils/embedBuilder.js';
import DataManager from '../utils/dataManager.js';

const ticketBlacklist = new DataManager('ticketblacklist.json');
const ticketStats = new DataManager('ticketstats.json');

export async function handleTicketButton(interaction) {
  const blacklistData = ticketBlacklist.getData() || {};
  const guildBlacklist = blacklistData[interaction.guild.id] || [];

  if (guildBlacklist.some(entry => entry.userId === interaction.user.id)) {
    const embed = errorEmbed(
      'Blacklistovan',
      'Ne možeš kreirati tickete jer si na blacklistu.'
    );
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const existingTicket = interaction.guild.channels.cache.find(
    c => c.name === `ticket-${interaction.user.username.toLowerCase().replace(/\s+/g, '-')}` && 
         c.type === ChannelType.GuildText
  );

  if (existingTicket) {
    const embed = errorEmbed(
      'Već Imaš Ticket',
      `Već imaš otvoren ticket: ${existingTicket}`
    );
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const ticketChannel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username.toLowerCase().replace(/\s+/g, '-')}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory
          ]
        },
        {
          id: interaction.client.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ManageChannels
          ]
        }
      ]
    });

    const welcomeEmbed = createEmbed(
      '🎫 Ticket Kreiran',
      `Dobrodošao ${interaction.user}!\n\nOpiši svoj problem i tim će ti uskoro pomoći.`,
      'success'
    );

    await ticketChannel.send({ content: `${interaction.user}`, embeds: [welcomeEmbed] });

    const stats = ticketStats.getData() || {};
    if (!stats[interaction.guild.id]) {
      stats[interaction.guild.id] = { total: 0, users: {} };
    }
    if (!stats[interaction.guild.id].users[interaction.user.id]) {
      stats[interaction.guild.id].users[interaction.user.id] = { created: 0, resolved: 0 };
    }
    stats[interaction.guild.id].total++;
    stats[interaction.guild.id].users[interaction.user.id].created++;
    ticketStats.saveData(stats);

    const embed = successEmbed(
      'Ticket Kreiran',
      `Tvoj ticket je kreiran: ${ticketChannel}`
    );
    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error('Greška pri kreiranju ticketa:', error);
    const embed = errorEmbed('Greška', 'Došlo je do greške prilikom kreiranja ticketa.');
    await interaction.editReply({ embeds: [embed] });
  }
}
