import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const messageStats = new DataManager('messagestats.json');

export default {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Prikazuje rank korisnika na serveru')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiji rank želiš videti (opciono)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('korisnik') || interaction.user;
    
    const stats = messageStats.getData() || {};
    const guildStats = stats[interaction.guild.id] || {};
    const userStats = guildStats[user.id] || { count: 0 };

    const sorted = Object.entries(guildStats)
      .sort(([, a], [, b]) => (b.count || 0) - (a.count || 0));
    
    const userRank = sorted.findIndex(([id]) => id === user.id) + 1;
    const totalUsers = sorted.length;

    if (userRank === 0 || userStats.count === 0) {
      const embed = errorEmbed(
        'Nema Podataka',
        `${user.username} još nema poruka na ovom serveru.`
      );
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const level = calculateLevel(userStats.count);
    const xpForNext = calculateXPForLevel(level + 1);
    const currentXP = userStats.count;
    const xpProgress = currentXP - calculateXPForLevel(level);
    const xpNeeded = xpForNext - calculateXPForLevel(level);
    const progressBar = createProgressBar(xpProgress, xpNeeded);

    const embed = createEmbed(`📊 Rank - ${user.username}`, '', 'info');
    embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
    
    embed.addFields(
      { name: '📈 Rank', value: `#${userRank} / ${totalUsers}`, inline: true },
      { name: '⭐ Level', value: `${level}`, inline: true },
      { name: '📝 Poruke', value: `${userStats.count}`, inline: true },
      { name: '📊 Progres do sledećeg levela', value: `${progressBar}\n${xpProgress}/${xpNeeded} XP`, inline: false }
    );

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
    const userStats = guildStats[user.id] || { count: 0 };

    const sorted = Object.entries(guildStats)
      .sort(([, a], [, b]) => (b.count || 0) - (a.count || 0));
    
    const userRank = sorted.findIndex(([id]) => id === user.id) + 1;
    const totalUsers = sorted.length;

    if (userRank === 0 || userStats.count === 0) {
      const embed = errorEmbed(
        'Nema Podataka',
        `${user.username} još nema poruka na ovom serveru.`
      );
      return await message.reply({ embeds: [embed] });
    }

    const level = calculateLevel(userStats.count);
    const xpForNext = calculateXPForLevel(level + 1);
    const currentXP = userStats.count;
    const xpProgress = currentXP - calculateXPForLevel(level);
    const xpNeeded = xpForNext - calculateXPForLevel(level);
    const progressBar = createProgressBar(xpProgress, xpNeeded);

    const embed = createEmbed(`📊 Rank - ${user.username}`, '', 'info');
    embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
    
    embed.addFields(
      { name: '📈 Rank', value: `#${userRank} / ${totalUsers}`, inline: true },
      { name: '⭐ Level', value: `${level}`, inline: true },
      { name: '📝 Poruke', value: `${userStats.count}`, inline: true },
      { name: '📊 Progres do sledećeg levela', value: `${progressBar}\n${xpProgress}/${xpNeeded} XP`, inline: false }
    );

    await message.reply({ embeds: [embed] });
  }
};

function calculateLevel(xp) {
  return Math.floor(0.1 * Math.sqrt(xp));
}

function calculateXPForLevel(level) {
  return Math.pow(level / 0.1, 2);
}

function createProgressBar(current, total, length = 20) {
  const percentage = Math.min(current / total, 1);
  const filled = Math.round(length * percentage);
  const empty = length - filled;
  return `[${'█'.repeat(filled)}${'░'.repeat(empty)}]`;
}
