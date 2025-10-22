import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const messageStats = new DataManager('messagestats.json');

export default {
  data: new SlashCommandBuilder()
    .setName('messages')
    .setDescription('Prikazuje statistiku poruka korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiju statistiku želiš videti (opciono)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('korisnik') || interaction.user;
    const member = interaction.guild.members.cache.get(user.id);

    const stats = messageStats.getData() || {};
    const guildStats = stats[interaction.guild.id] || {};
    const userStats = guildStats[user.id] || { count: 0, lastMessage: null };

    const totalMessages = Object.values(guildStats).reduce((acc, s) => acc + (s.count || 0), 0);
    const userRank = Object.entries(guildStats)
      .sort(([, a], [, b]) => (b.count || 0) - (a.count || 0))
      .findIndex(([id]) => id === user.id) + 1;

    const embed = createEmbed('📊 Statistika Poruka', '', 'info');
    embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
    embed.addFields(
      { name: '👤 Korisnik', value: `${user}`, inline: true },
      { name: '📝 Poruka', value: `${userStats.count}`, inline: true },
      { name: '📈 Rang', value: userRank > 0 ? `#${userRank}` : 'N/A', inline: true }
    );

    if (totalMessages > 0) {
      const percentage = ((userStats.count / totalMessages) * 100).toFixed(2);
      embed.addFields({
        name: '📊 Procenat',
        value: `${percentage}% od svih poruka na serveru`,
        inline: false
      });
    }

    if (userStats.lastMessage) {
      embed.addFields({
        name: '⏰ Poslednja poruka',
        value: `<t:${Math.floor(userStats.lastMessage / 1000)}:R>`,
        inline: true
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

    const stats = messageStats.getData() || {};
    const guildStats = stats[message.guild.id] || {};
    const userStats = guildStats[user.id] || { count: 0, lastMessage: null };

    const totalMessages = Object.values(guildStats).reduce((acc, s) => acc + (s.count || 0), 0);
    const userRank = Object.entries(guildStats)
      .sort(([, a], [, b]) => (b.count || 0) - (a.count || 0))
      .findIndex(([id]) => id === user.id) + 1;

    const embed = createEmbed('📊 Statistika Poruka', '', 'info');
    embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
    embed.addFields(
      { name: '👤 Korisnik', value: `${user}`, inline: true },
      { name: '📝 Poruka', value: `${userStats.count}`, inline: true },
      { name: '📈 Rang', value: userRank > 0 ? `#${userRank}` : 'N/A', inline: true }
    );

    if (totalMessages > 0) {
      const percentage = ((userStats.count / totalMessages) * 100).toFixed(2);
      embed.addFields({
        name: '📊 Procenat',
        value: `${percentage}% od svih poruka na serveru`,
        inline: false
      });
    }

    if (userStats.lastMessage) {
      embed.addFields({
        name: '⏰ Poslednja poruka',
        value: `<t:${Math.floor(userStats.lastMessage / 1000)}:R>`,
        inline: true
      });
    }

    await message.reply({ embeds: [embed] });
  }
};
