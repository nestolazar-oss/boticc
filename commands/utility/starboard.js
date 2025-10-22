import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const starboardManager = new DataManager('data/starboard.json');

export default {
  data: new SlashCommandBuilder()
    .setName('starboard')
    .setDescription('Konfiguracija starboard sistema')
    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Postavlja starboard kanal')
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Kanal gde će se prikazivati označene poruke')
            .setRequired(true)
        )
        .addIntegerOption(option =>
          option.setName('threshold')
            .setDescription('Broj zvezdica potreban za starboard (default: 3)')
            .setRequired(false)
            .setMinValue(1)
            .setMaxValue(50)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('disable')
        .setDescription('Isključuje starboard sistem')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('config')
        .setDescription('Prikazuje trenutnu konfiguraciju starboard-a')
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const config = starboardManager.getData() || {};

    if (subcommand === 'setup') {
      const channel = interaction.options.getChannel('kanal');
      const threshold = interaction.options.getInteger('threshold') || 3;

      config[interaction.guild.id] = {
        channelId: channel.id,
        threshold: threshold,
        emoji: '⭐',
        starredMessages: {}
      };
      starboardManager.saveData(config);

      const embed = successEmbed(
        'Starboard konfigurisan',
        `Starboard kanal: ${channel}\nPotreban broj zvezdica: ${threshold}`
      );
      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'disable') {
      if (!config[interaction.guild.id]) {
        const embed = errorEmbed('Greška', 'Starboard nije bio konfigurisan.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      delete config[interaction.guild.id];
      starboardManager.saveData(config);

      const embed = successEmbed('Starboard isključen', 'Starboard sistem je uspešno isključen.');
      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'config') {
      const guildConfig = config[interaction.guild.id];

      if (!guildConfig) {
        const embed = errorEmbed('Greška', 'Starboard nije konfigurisan. Koristi `/starboard setup` da ga konfigurišeš.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('Starboard Konfiguracija', '', 'info');
      embed.addFields(
        { name: '📌 Kanal', value: `<#${guildConfig.channelId}>`, inline: true },
        { name: '⭐ Threshold', value: `${guildConfig.threshold}`, inline: true },
        { name: '📊 Označene poruke', value: `${Object.keys(guildConfig.starredMessages || {}).length}`, inline: true }
      );

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const subcommand = args[0]?.toLowerCase();
    const config = starboardManager.getData() || {};

    if (!subcommand || !['setup', 'disable', 'config'].includes(subcommand)) {
      const embed = errorEmbed(
        'Greška',
        'Upotreba: `.starboard setup <#kanal> [threshold]` ili `.starboard disable` ili `.starboard config`'
      );
      return await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'config') {
      const guildConfig = config[message.guild.id];

      if (!guildConfig) {
        const embed = errorEmbed('Greška', 'Starboard nije konfigurisan. Koristi `.starboard setup <#kanal>` da ga konfigurišeš.');
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed('Starboard Konfiguracija', '', 'info');
      embed.addFields(
        { name: '📌 Kanal', value: `<#${guildConfig.channelId}>`, inline: true },
        { name: '⭐ Threshold', value: `${guildConfig.threshold}`, inline: true },
        { name: '📊 Označene poruke', value: `${Object.keys(guildConfig.starredMessages || {}).length}`, inline: true }
      );

      return await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'disable') {
      if (!config[message.guild.id]) {
        const embed = errorEmbed('Greška', 'Starboard nije bio konfigurisan.');
        return await message.reply({ embeds: [embed] });
      }

      delete config[message.guild.id];
      starboardManager.saveData(config);

      const embed = successEmbed('Starboard isključen', 'Starboard sistem je uspešno isključen.');
      return await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'setup') {
      const channelMatch = args[1]?.match(/^<#(\d+)>$/);
      if (!channelMatch) {
        const embed = errorEmbed('Greška', 'Molim te označi kanal. Upotreba: `.starboard setup <#kanal> [threshold]`');
        return await message.reply({ embeds: [embed] });
      }

      const channelId = channelMatch[1];
      const channel = message.guild.channels.cache.get(channelId);

      if (!channel) {
        const embed = errorEmbed('Greška', 'Kanal nije pronađen.');
        return await message.reply({ embeds: [embed] });
      }

      const threshold = parseInt(args[2]) || 3;

      if (isNaN(threshold) || threshold < 1 || threshold > 50) {
        const embed = errorEmbed('Greška', 'Threshold mora biti broj između 1 i 50.');
        return await message.reply({ embeds: [embed] });
      }

      config[message.guild.id] = {
        channelId: channel.id,
        threshold: threshold,
        emoji: '⭐',
        starredMessages: {}
      };
      starboardManager.saveData(config);

      const embed = successEmbed(
        'Starboard konfigurisan',
        `Starboard kanal: ${channel}\nPotreban broj zvezdica: ${threshold}`
      );
      await message.reply({ embeds: [embed] });
    }
  }
};
