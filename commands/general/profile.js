import { SlashCommandBuilder } from 'discord.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const messageStats = new DataManager('messagestats.json');

export default {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Prikazuje profil korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiji profil želiš videti (opciono)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('korisnik') || interaction.user;
    const member = interaction.guild.members.cache.get(user.id);

    if (!member) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen na ovom serveru.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const stats = messageStats.getData() || {};
    const guildStats = stats[interaction.guild.id] || {};
    const userStats = guildStats[user.id] || { count: 0 };

    const roles = member.roles.cache
      .filter(role => role.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(role => role)
      .slice(0, 10);

    const embed = createEmbed(`Profil - ${user.username}`, '', 'info');
    embed.setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }));
    
    if (member.presence) {
      const statusEmoji = {
        online: '🟢',
        idle: '🟡',
        dnd: '🔴',
        offline: '⚫'
      };
      const status = member.presence.status;
      embed.addFields({
        name: '📊 Status',
        value: `${statusEmoji[status] || '⚫'} ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        inline: true
      });
    }

    embed.addFields(
      { name: '🆔 ID', value: `\`${user.id}\``, inline: true },
      { name: '📅 Kreiran', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>`, inline: true },
      { name: '📥 Pridružio se', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:D>`, inline: true },
      { name: '📝 Poruke', value: `${userStats.count}`, inline: true },
      { name: '🎭 Nadimak', value: member.nickname || 'Nema', inline: true }
    );

    if (roles.length > 0) {
      embed.addFields({
        name: `🎨 Role (${roles.length})`,
        value: roles.join(' '),
        inline: false
      });
    }

    if (member.premiumSince) {
      embed.addFields({
        name: '💎 Server Booster',
        value: `Od <t:${Math.floor(member.premiumSinceTimestamp / 1000)}:D>`,
        inline: false
      });
    }

    await interaction.reply({ embeds: [embed] });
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
      }
    }

    const member = message.guild.members.cache.get(user.id);

    if (!member) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen na ovom serveru.');
      return await message.reply({ embeds: [embed] });
    }

    const stats = messageStats.getData() || {};
    const guildStats = stats[message.guild.id] || {};
    const userStats = guildStats[user.id] || { count: 0 };

    const roles = member.roles.cache
      .filter(role => role.id !== message.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(role => role)
      .slice(0, 10);

    const embed = createEmbed(`Profil - ${user.username}`, '', 'info');
    embed.setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }));
    
    if (member.presence) {
      const statusEmoji = {
        online: '🟢',
        idle: '🟡',
        dnd: '🔴',
        offline: '⚫'
      };
      const status = member.presence.status;
      embed.addFields({
        name: '📊 Status',
        value: `${statusEmoji[status] || '⚫'} ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        inline: true
      });
    }

    embed.addFields(
      { name: '🆔 ID', value: `\`${user.id}\``, inline: true },
      { name: '📅 Kreiran', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>`, inline: true },
      { name: '📥 Pridružio se', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:D>`, inline: true },
      { name: '📝 Poruke', value: `${userStats.count}`, inline: true },
      { name: '🎭 Nadimak', value: member.nickname || 'Nema', inline: true }
    );

    if (roles.length > 0) {
      embed.addFields({
        name: `🎨 Role (${roles.length})`,
        value: roles.join(' '),
        inline: false
      });
    }

    if (member.premiumSince) {
      embed.addFields({
        name: '💎 Server Booster',
        value: `Od <t:${Math.floor(member.premiumSinceTimestamp / 1000)}:D>`,
        inline: false
      });
    }

    await message.reply({ embeds: [embed] });
  }
};
