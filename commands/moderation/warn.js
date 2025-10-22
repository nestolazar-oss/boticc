import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';
import DataManager from '../../utils/dataManager.js';

const warnings = new DataManager('warnings.json');

export default {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Daje upozorenje korisniku')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojeg želiš upozoriti')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog upozorenja')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const user = interaction.options.getUser('korisnik');
    const reason = interaction.options.getString('razlog') || 'Nije naveden razlog';

    if (user.id === interaction.user.id) {
      const embed = errorEmbed('Greška', 'Ne možeš upozoriti sam sebe!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (user.bot) {
      const embed = errorEmbed('Greška', 'Ne možeš upozoriti bota!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const member = interaction.guild.members.cache.get(user.id);
    if (member && member.permissions.has(PermissionFlagsBits.Administrator)) {
      const embed = errorEmbed('Greška', 'Ne možeš upozoriti administratora!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const data = warnings.getData() || {};
    if (!data[interaction.guild.id]) {
      data[interaction.guild.id] = {};
    }
    if (!data[interaction.guild.id][user.id]) {
      data[interaction.guild.id][user.id] = [];
    }

    const warning = {
      id: Date.now().toString(),
      moderator: interaction.user.id,
      reason: reason,
      timestamp: Date.now()
    };

    data[interaction.guild.id][user.id].push(warning);
    warnings.saveData(data);

    const warnCount = data[interaction.guild.id][user.id].length;

    const userEmbed = errorEmbed(
      `⚠️ Upozorenje na ${interaction.guild.name}`,
      `**Razlog:** ${reason}\n**Moderator:** ${interaction.user}\n\nOvo je tvoje **${warnCount}.** upozorenje.`
    );

    try {
      await user.send({ embeds: [userEmbed] });
    } catch (error) {
      // Korisnik ne prima DM
    }

    const embed = successEmbed(
      'Upozorenje Dato',
      `${user} je upozoren.\n**Razlog:** ${reason}\n**Ukupno upozorenja:** ${warnCount}`
    );

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.warn <@korisnik> [razlog]`');
      return await message.reply({ embeds: [embed] });
    }

    const mention = args[0].match(/^<@!?(\d+)>$/);
    if (!mention) {
      const embed = errorEmbed('Greška', 'Molim te označi korisnika.');
      return await message.reply({ embeds: [embed] });
    }

    const userId = mention[1];
    const user = await message.client.users.fetch(userId).catch(() => null);

    if (!user) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
      return await message.reply({ embeds: [embed] });
    }

    const reason = args.slice(1).join(' ') || 'Nije naveden razlog';

    if (user.id === message.author.id) {
      const embed = errorEmbed('Greška', 'Ne možeš upozoriti sam sebe!');
      return await message.reply({ embeds: [embed] });
    }

    if (user.bot) {
      const embed = errorEmbed('Greška', 'Ne možeš upozoriti bota!');
      return await message.reply({ embeds: [embed] });
    }

    const member = message.guild.members.cache.get(user.id);
    if (member && member.permissions.has(PermissionFlagsBits.Administrator)) {
      const embed = errorEmbed('Greška', 'Ne možeš upozoriti administratora!');
      return await message.reply({ embeds: [embed] });
    }

    const data = warnings.getData() || {};
    if (!data[message.guild.id]) {
      data[message.guild.id] = {};
    }
    if (!data[message.guild.id][user.id]) {
      data[message.guild.id][user.id] = [];
    }

    const warning = {
      id: Date.now().toString(),
      moderator: message.author.id,
      reason: reason,
      timestamp: Date.now()
    };

    data[message.guild.id][user.id].push(warning);
    warnings.saveData(data);

    const warnCount = data[message.guild.id][user.id].length;

    const userEmbed = errorEmbed(
      `⚠️ Upozorenje na ${message.guild.name}`,
      `**Razlog:** ${reason}\n**Moderator:** ${message.author}\n\nOvo je tvoje **${warnCount}.** upozorenje.`
    );

    try {
      await user.send({ embeds: [userEmbed] });
    } catch (error) {
      // Korisnik ne prima DM
    }

    const embed = successEmbed(
      'Upozorenje Dato',
      `${user} je upozoren.\n**Razlog:** ${reason}\n**Ukupno upozorenja:** ${warnCount}`
    );

    await message.reply({ embeds: [embed] });
  }
};
