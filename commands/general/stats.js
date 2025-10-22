import { SlashCommandBuilder } from 'discord.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const messageStats = new DataManager('messagestats.json');

export default {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Prikazuje statistike servera ili bota')
    .addStringOption(option =>
      option.setName('tip')
        .setDescription('Tip statistike')
        .setRequired(false)
        .addChoices(
          { name: 'Server', value: 'server' },
          { name: 'Bot', value: 'bot' }
        )
    ),

  async execute(interaction) {
    const type = interaction.options.getString('tip') || 'server';

    if (type === 'server') {
      const guild = interaction.guild;
      
      const textChannels = guild.channels.cache.filter(c => c.type === 0).size;
      const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size;
      const categories = guild.channels.cache.filter(c => c.type === 4).size;
      
      const stats = messageStats.getData() || {};
      const guildStats = stats[guild.id] || {};
      const totalMessages = Object.values(guildStats).reduce((acc, s) => acc + (s.count || 0), 0);

      const embed = createEmbed('📊 Statistike Servera', '', 'info');
      embed.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }));
      
      embed.addFields(
        { name: '👑 Vlasnik', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '🆔 ID', value: `\`${guild.id}\``, inline: true },
        { name: '👥 Članovi', value: `${guild.memberCount}`, inline: true },
        { name: '💬 Tekstualni kanali', value: `${textChannels}`, inline: true },
        { name: '🔊 Voice kanali', value: `${voiceChannels}`, inline: true },
        { name: '📁 Kategorije', value: `${categories}`, inline: true },
        { name: '🎨 Role', value: `${guild.roles.cache.size}`, inline: true },
        { name: '😀 Emoji', value: `${guild.emojis.cache.size}`, inline: true }
      );

      if (totalMessages > 0) {
        embed.addFields({
          name: '📝 Ukupno poruka',
          value: `${totalMessages.toLocaleString()}`,
          inline: true
        });
      }

      if (guild.premiumSubscriptionCount > 0) {
        embed.addFields({
          name: '💎 Server Boost',
          value: `Level ${guild.premiumTier} (${guild.premiumSubscriptionCount} boosts)`,
          inline: false
        });
      }

      await interaction.reply({ embeds: [embed] });
    }

    if (type === 'bot') {
      const client = interaction.client;
      const uptime = process.uptime();
      
      const days = Math.floor(uptime / 86400);
      const hours = Math.floor(uptime / 3600) % 24;
      const minutes = Math.floor(uptime / 60) % 60;
      const seconds = Math.floor(uptime) % 60;
      
      const uptimeStr = `${days}d ${hours}h ${minutes}m ${seconds}s`;

      const embed = createEmbed('🤖 Statistike Bota', '', 'info');
      embed.setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }));
      
      embed.addFields(
        { name: '📊 Servera', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Korisnika', value: `${client.users.cache.size}`, inline: true },
        { name: '💬 Kanala', value: `${client.channels.cache.size}`, inline: true },
        { name: '📝 Komandi', value: `${client.commands.size}`, inline: true },
        { name: '⏰ Uptime', value: uptimeStr, inline: true },
        { name: '🏓 Ping', value: `${client.ws.ping}ms`, inline: true },
        { name: '💾 Memorija', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:D>`, inline: true }
      );

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const type = args[0]?.toLowerCase() === 'bot' ? 'bot' : 'server';

    if (type === 'server') {
      const guild = message.guild;
      
      const textChannels = guild.channels.cache.filter(c => c.type === 0).size;
      const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size;
      const categories = guild.channels.cache.filter(c => c.type === 4).size;
      
      const stats = messageStats.getData() || {};
      const guildStats = stats[guild.id] || {};
      const totalMessages = Object.values(guildStats).reduce((acc, s) => acc + (s.count || 0), 0);

      const embed = createEmbed('📊 Statistike Servera', '', 'info');
      embed.setThumbnail(guild.iconURL({ dynamic: true, size: 256 }));
      
      embed.addFields(
        { name: '👑 Vlasnik', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '🆔 ID', value: `\`${guild.id}\``, inline: true },
        { name: '👥 Članovi', value: `${guild.memberCount}`, inline: true },
        { name: '💬 Tekstualni kanali', value: `${textChannels}`, inline: true },
        { name: '🔊 Voice kanali', value: `${voiceChannels}`, inline: true },
        { name: '📁 Kategorije', value: `${categories}`, inline: true },
        { name: '🎨 Role', value: `${guild.roles.cache.size}`, inline: true },
        { name: '😀 Emoji', value: `${guild.emojis.cache.size}`, inline: true }
      );

      if (totalMessages > 0) {
        embed.addFields({
          name: '📝 Ukupno poruka',
          value: `${totalMessages.toLocaleString()}`,
          inline: true
        });
      }

      if (guild.premiumSubscriptionCount > 0) {
        embed.addFields({
          name: '💎 Server Boost',
          value: `Level ${guild.premiumTier} (${guild.premiumSubscriptionCount} boosts)`,
          inline: false
        });
      }

      await message.reply({ embeds: [embed] });
    }

    if (type === 'bot') {
      const client = message.client;
      const uptime = process.uptime();
      
      const days = Math.floor(uptime / 86400);
      const hours = Math.floor(uptime / 3600) % 24;
      const minutes = Math.floor(uptime / 60) % 60;
      const seconds = Math.floor(uptime) % 60;
      
      const uptimeStr = `${days}d ${hours}h ${minutes}m ${seconds}s`;

      const embed = createEmbed('🤖 Statistike Bota', '', 'info');
      embed.setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }));
      
      embed.addFields(
        { name: '📊 Servera', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Korisnika', value: `${client.users.cache.size}`, inline: true },
        { name: '💬 Kanala', value: `${client.channels.cache.size}`, inline: true },
        { name: '📝 Komandi', value: `${client.commands.size}`, inline: true },
        { name: '⏰ Uptime', value: uptimeStr, inline: true },
        { name: '🏓 Ping', value: `${client.ws.ping}ms`, inline: true },
        { name: '💾 Memorija', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:D>`, inline: true }
      );

      await message.reply({ embeds: [embed] });
    }
  }
};
