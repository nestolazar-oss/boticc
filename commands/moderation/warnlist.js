import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';
import DataManager from '../../utils/dataManager.js';

const warnings = new DataManager('warnings.json');

export default {
  data: new SlashCommandBuilder()
    .setName('warnlist')
    .setDescription('Prikazuje upozorenja korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čija upozorenja želiš videti (opciono)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const user = interaction.options.getUser('korisnik');
    const data = warnings.getData() || {};
    const guildWarnings = data[interaction.guild.id] || {};

    if (user) {
      const userWarnings = guildWarnings[user.id] || [];

      if (userWarnings.length === 0) {
        const embed = errorEmbed('Nema Upozorenja', `${user.username} nema upozorenja.`);
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed(`⚠️ Upozorenja - ${user.username}`, '', 'warning');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));

      const warnList = userWarnings.map((warn, index) => {
        const date = new Date(warn.timestamp);
        return `**${index + 1}.** <t:${Math.floor(warn.timestamp / 1000)}:D>\n` +
               `Moderator: <@${warn.moderator}>\n` +
               `Razlog: ${warn.reason}`;
      }).join('\n\n');

      embed.setDescription(warnList);
      embed.addFields({ name: 'Ukupno', value: `${userWarnings.length} upozorenja`, inline: true });

      await interaction.reply({ embeds: [embed] });
    } else {
      const allWarnings = Object.entries(guildWarnings)
        .map(([userId, warns]) => ({ userId, count: warns.length }))
        .filter(w => w.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      if (allWarnings.length === 0) {
        const embed = errorEmbed('Nema Upozorenja', 'Nema korisnika sa upozorenjima na ovom serveru.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('⚠️ Lista Upozorenja', '', 'warning');
      
      const list = allWarnings.map((w, i) => 
        `**${i + 1}.** <@${w.userId}> - ${w.count} upozorenja`
      ).join('\n');

      embed.setDescription(list);
      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const data = warnings.getData() || {};
    const guildWarnings = data[message.guild.id] || {};

    let user = null;
    if (args.length > 0) {
      const mention = args[0].match(/^<@!?(\d+)>$/);
      if (mention) {
        const userId = mention[1];
        user = await message.client.users.fetch(userId).catch(() => null);
      }
    }

    if (user) {
      const userWarnings = guildWarnings[user.id] || [];

      if (userWarnings.length === 0) {
        const embed = errorEmbed('Nema Upozorenja', `${user.username} nema upozorenja.`);
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed(`⚠️ Upozorenja - ${user.username}`, '', 'warning');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));

      const warnList = userWarnings.map((warn, index) => {
        const date = new Date(warn.timestamp);
        return `**${index + 1}.** <t:${Math.floor(warn.timestamp / 1000)}:D>\n` +
               `Moderator: <@${warn.moderator}>\n` +
               `Razlog: ${warn.reason}`;
      }).join('\n\n');

      embed.setDescription(warnList);
      embed.addFields({ name: 'Ukupno', value: `${userWarnings.length} upozorenja`, inline: true });

      await message.reply({ embeds: [embed] });
    } else {
      const allWarnings = Object.entries(guildWarnings)
        .map(([userId, warns]) => ({ userId, count: warns.length }))
        .filter(w => w.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      if (allWarnings.length === 0) {
        const embed = errorEmbed('Nema Upozorenja', 'Nema korisnika sa upozorenjima na ovom serveru.');
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed('⚠️ Lista Upozorenja', '', 'warning');
      
      const list = allWarnings.map((w, i) => 
        `**${i + 1}.** <@${w.userId}> - ${w.count} upozorenja`
      ).join('\n');

      embed.setDescription(list);
      await message.reply({ embeds: [embed] });
    }
  }
};
