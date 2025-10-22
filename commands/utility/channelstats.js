import { SlashCommandBuilder, ChannelType, PermissionFlagsBits } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('channelstats')
    .setDescription('Prikazuje detaljne statistike o kanalu')
    .addChannelOption(option =>
      option.setName('kanal')
        .setDescription('Kanal za koji želiš statistike (opciono)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel('kanal') || interaction.channel;

    const embed = createEmbed('📊 Statistike Kanala', '', 'info');

    embed.addFields(
      { name: '📝 Naziv', value: channel.name, inline: true },
      { name: '🆔 ID', value: `\`${channel.id}\``, inline: true },
      { name: '📂 Tip', value: getChannelTypeName(channel.type), inline: true }
    );

    if (channel.topic) {
      embed.addFields({ name: '📋 Tema', value: channel.topic });
    }

    if (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) {
      embed.addFields(
        { name: '🔞 NSFW', value: channel.nsfw ? 'Da' : 'Ne', inline: true },
        { name: '⏱️ Slow Mode', value: channel.rateLimitPerUser ? `${channel.rateLimitPerUser}s` : 'Isključen', inline: true }
      );
    }

    if (channel.type === ChannelType.GuildVoice || channel.type === ChannelType.GuildStageVoice) {
      embed.addFields(
        { name: '👥 Korisnika u kanalu', value: `${channel.members.size}`, inline: true },
        { name: '🔢 Limit korisnika', value: channel.userLimit === 0 ? 'Bez limita' : `${channel.userLimit}`, inline: true },
        { name: '🎚️ Bitrate', value: `${channel.bitrate / 1000}kbps`, inline: true }
      );
    }

    if (channel.parentId) {
      embed.addFields({ name: '📁 Kategorija', value: `<#${channel.parentId}>`, inline: true });
    }

    embed.addFields(
      { name: '📅 Kreiran', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:F>`, inline: false },
      { name: '🔗 Pozicija', value: `${channel.position}`, inline: true }
    );

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    let channel = message.channel;

    if (args.length > 0) {
      const channelMatch = args[0].match(/^<#(\d+)>$/);
      if (channelMatch) {
        const channelId = channelMatch[1];
        channel = message.guild.channels.cache.get(channelId);
        if (!channel) {
          const embed = errorEmbed('Greška', 'Kanal nije pronađen.');
          return await message.reply({ embeds: [embed] });
        }
      }
    }

    const embed = createEmbed('📊 Statistike Kanala', '', 'info');

    embed.addFields(
      { name: '📝 Naziv', value: channel.name, inline: true },
      { name: '🆔 ID', value: `\`${channel.id}\``, inline: true },
      { name: '📂 Tip', value: getChannelTypeName(channel.type), inline: true }
    );

    if (channel.topic) {
      embed.addFields({ name: '📋 Tema', value: channel.topic });
    }

    if (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) {
      embed.addFields(
        { name: '🔞 NSFW', value: channel.nsfw ? 'Da' : 'Ne', inline: true },
        { name: '⏱️ Slow Mode', value: channel.rateLimitPerUser ? `${channel.rateLimitPerUser}s` : 'Isključen', inline: true }
      );
    }

    if (channel.type === ChannelType.GuildVoice || channel.type === ChannelType.GuildStageVoice) {
      embed.addFields(
        { name: '👥 Korisnika u kanalu', value: `${channel.members.size}`, inline: true },
        { name: '🔢 Limit korisnika', value: channel.userLimit === 0 ? 'Bez limita' : `${channel.userLimit}`, inline: true },
        { name: '🎚️ Bitrate', value: `${channel.bitrate / 1000}kbps`, inline: true }
      );
    }

    if (channel.parentId) {
      embed.addFields({ name: '📁 Kategorija', value: `<#${channel.parentId}>`, inline: true });
    }

    embed.addFields(
      { name: '📅 Kreiran', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:F>`, inline: false },
      { name: '🔗 Pozicija', value: `${channel.position}`, inline: true }
    );

    await message.reply({ embeds: [embed] });
  }
};

function getChannelTypeName(type) {
  const types = {
    [ChannelType.GuildText]: '💬 Tekstualni',
    [ChannelType.GuildVoice]: '🔊 Voice',
    [ChannelType.GuildCategory]: '📁 Kategorija',
    [ChannelType.GuildAnnouncement]: '📢 Objave',
    [ChannelType.AnnouncementThread]: '🧵 Thread objave',
    [ChannelType.PublicThread]: '🧵 Javni thread',
    [ChannelType.PrivateThread]: '🧵 Privatni thread',
    [ChannelType.GuildStageVoice]: '🎤 Stage',
    [ChannelType.GuildForum]: '💭 Forum'
  };
  return types[type] || 'Nepoznat';
}
