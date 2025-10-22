const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Prikazuje informacije o serveru'),

  async execute(interaction) {
    const guild = interaction.guild;
    
    const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;

    const embed = createEmbed('default', {
      title: `📊 Informacije o serveru: ${guild.name}`,
      thumbnail: guild.iconURL({ dynamic: true, size: 256 }),
      fields: [
        { name: '🆔 ID', value: guild.id, inline: true },
        { name: '👑 Vlasnik', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
        { name: '👥 Članovi', value: guild.memberCount.toString(), inline: true },
        { name: '🤖 Botovi', value: guild.members.cache.filter(m => m.user.bot).size.toString(), inline: true },
        { name: '🟢 Online', value: guild.members.cache.filter(m => m.presence?.status === 'online').size.toString(), inline: true },
        { name: '📝 Tekstualni kanali', value: textChannels.toString(), inline: true },
        { name: '🔊 Glasovni kanali', value: voiceChannels.toString(), inline: true },
        { name: '📂 Kategorije', value: categories.toString(), inline: true },
        { name: '🎭 Role', value: guild.roles.cache.size.toString(), inline: true },
        { name: '😀 Emojis', value: guild.emojis.cache.size.toString(), inline: true },
        { name: '📌 Stickers', value: guild.stickers.cache.size.toString(), inline: true },
        { name: '🔐 Verification Level', value: guild.verificationLevel.toString(), inline: true },
        { name: '💬 Boost Level', value: guild.premiumTier.toString(), inline: true },
        { name: '💎 Boosts', value: guild.premiumSubscriptionCount?.toString() || '0', inline: true }
      ],
      user: interaction.user
    });

    if (guild.banner) {
      embed.setImage(guild.bannerURL({ size: 1024 }));
    }

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message) {
    const guild = message.guild;
    
    const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;

    const embed = createEmbed('default', {
      title: `📊 Informacije o serveru: ${guild.name}`,
      thumbnail: guild.iconURL({ dynamic: true, size: 256 }),
      fields: [
        { name: '🆔 ID', value: guild.id, inline: true },
        { name: '👑 Vlasnik', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
        { name: '👥 Članovi', value: guild.memberCount.toString(), inline: true },
        { name: '🤖 Botovi', value: guild.members.cache.filter(m => m.user.bot).size.toString(), inline: true },
        { name: '🟢 Online', value: guild.members.cache.filter(m => m.presence?.status === 'online').size.toString(), inline: true },
        { name: '📝 Tekstualni kanali', value: textChannels.toString(), inline: true },
        { name: '🔊 Glasovni kanali', value: voiceChannels.toString(), inline: true },
        { name: '📂 Kategorije', value: categories.toString(), inline: true },
        { name: '🎭 Role', value: guild.roles.cache.size.toString(), inline: true },
        { name: '😀 Emojis', value: guild.emojis.cache.size.toString(), inline: true },
        { name: '📌 Stickers', value: guild.stickers.cache.size.toString(), inline: true },
        { name: '🔐 Verification Level', value: guild.verificationLevel.toString(), inline: true },
        { name: '💬 Boost Level', value: guild.premiumTier.toString(), inline: true },
        { name: '💎 Boosts', value: guild.premiumSubscriptionCount?.toString() || '0', inline: true }
      ],
      user: message.author
    });

    if (guild.banner) {
      embed.setImage(guild.bannerURL({ size: 1024 }));
    }

    await message.reply({ embeds: [embed] });
  }
};
