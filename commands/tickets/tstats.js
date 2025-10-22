import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const ticketStats = new DataManager('ticketstats.json');

export default {
  data: new SlashCommandBuilder()
    .setName('tstats')
    .setDescription('Prikazuje statistiku ticketa')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiju statistiku ticketa želiš videti (opciono)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const user = interaction.options.getUser('korisnik');
    const stats = ticketStats.getData() || {};
    const guildStats = stats[interaction.guild.id] || { total: 0, users: {} };

    if (user) {
      const userStats = guildStats.users[user.id] || { created: 0, resolved: 0 };

      const embed = createEmbed(`🎫 Ticket Statistika - ${user.username}`, '', 'info');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
      embed.addFields(
        { name: '📝 Kreirani ticketi', value: `${userStats.created}`, inline: true },
        { name: '✅ Rešeni ticketi', value: `${userStats.resolved}`, inline: true }
      );

      await interaction.reply({ embeds: [embed] });
    } else {
      const embed = createEmbed('🎫 Ticket Statistika Servera', '', 'info');
      embed.addFields(
        { name: '📊 Ukupno ticketa', value: `${guildStats.total}`, inline: true },
        { name: '👥 Korisnika sa ticketima', value: `${Object.keys(guildStats.users).length}`, inline: true }
      );

      const topUsers = Object.entries(guildStats.users)
        .sort(([, a], [, b]) => b.created - a.created)
        .slice(0, 5);

      if (topUsers.length > 0) {
        const topList = topUsers.map(([userId, data], i) => 
          `**${i + 1}.** <@${userId}> - ${data.created} ticketa`
        ).join('\n');

        embed.addFields({
          name: '🏆 Top Korisnici',
          value: topList,
          inline: false
        });
      }

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const stats = ticketStats.getData() || {};
    const guildStats = stats[message.guild.id] || { total: 0, users: {} };

    let user = null;
    if (args.length > 0) {
      const mention = args[0].match(/^<@!?(\d+)>$/);
      if (mention) {
        const userId = mention[1];
        user = await message.client.users.fetch(userId).catch(() => null);
      }
    }

    if (user) {
      const userStats = guildStats.users[user.id] || { created: 0, resolved: 0 };

      const embed = createEmbed(`🎫 Ticket Statistika - ${user.username}`, '', 'info');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
      embed.addFields(
        { name: '📝 Kreirani ticketi', value: `${userStats.created}`, inline: true },
        { name: '✅ Rešeni ticketi', value: `${userStats.resolved}`, inline: true }
      );

      await message.reply({ embeds: [embed] });
    } else {
      const embed = createEmbed('🎫 Ticket Statistika Servera', '', 'info');
      embed.addFields(
        { name: '📊 Ukupno ticketa', value: `${guildStats.total}`, inline: true },
        { name: '👥 Korisnika sa ticketima', value: `${Object.keys(guildStats.users).length}`, inline: true }
      );

      const topUsers = Object.entries(guildStats.users)
        .sort(([, a], [, b]) => b.created - a.created)
        .slice(0, 5);

      if (topUsers.length > 0) {
        const topList = topUsers.map(([userId, data], i) => 
          `**${i + 1}.** <@${userId}> - ${data.created} ticketa`
        ).join('\n');

        embed.addFields({
          name: '🏆 Top Korisnici',
          value: topList,
          inline: false
        });
      }

      await message.reply({ embeds: [embed] });
    }
  }
};
