import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import fs from 'fs';

export default {
  data: new SlashCommandBuilder()
    .setName('config')
    .setDescription('Prikazuje konfiguraciju bota')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (interaction.user.id !== interaction.guild.ownerId) {
      const embed = errorEmbed('Greška', 'Samo vlasnik servera može koristiti ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    try {
      const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

      const embed = createEmbed('⚙️ Bot Konfiguracija', '', 'info');
      
      embed.addFields(
        { name: '🔧 Prefix', value: `\`${config.prefix}\``, inline: true },
        { name: '🎨 Brand Color', value: `\`${config.colors.default}\``, inline: true },
        { name: '✅ Success Color', value: `\`${config.colors.success}\``, inline: true },
        { name: '❌ Error Color', value: `\`${config.colors.error}\``, inline: true },
        { name: '⚠️ Warning Color', value: `\`${config.colors.warning}\``, inline: true },
        { name: 'ℹ️ Info Color', value: `\`${config.colors.info}\``, inline: true }
      );

      if (config.supporterRoleId) {
        embed.addFields({
          name: '🎭 Supporter Role',
          value: `<@&${config.supporterRoleId}>`,
          inline: true
        });
      }

      if (config.supportChannelId) {
        embed.addFields({
          name: '📢 Support Channel',
          value: `<#${config.supportChannelId}>`,
          inline: true
        });
      }

      if (config.tempVoiceChannelId) {
        embed.addFields({
          name: '🔊 TempVoice Channel',
          value: `<#${config.tempVoiceChannelId}>`,
          inline: true
        });
      }

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom čitanja konfiguracije.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message) {
    if (message.author.id !== message.guild.ownerId) {
      const embed = errorEmbed('Greška', 'Samo vlasnik servera može koristiti ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    try {
      const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

      const embed = createEmbed('⚙️ Bot Konfiguracija', '', 'info');
      
      embed.addFields(
        { name: '🔧 Prefix', value: `\`${config.prefix}\``, inline: true },
        { name: '🎨 Brand Color', value: `\`${config.colors.default}\``, inline: true },
        { name: '✅ Success Color', value: `\`${config.colors.success}\``, inline: true },
        { name: '❌ Error Color', value: `\`${config.colors.error}\``, inline: true },
        { name: '⚠️ Warning Color', value: `\`${config.colors.warning}\``, inline: true },
        { name: 'ℹ️ Info Color', value: `\`${config.colors.info}\``, inline: true }
      );

      if (config.supporterRoleId) {
        embed.addFields({
          name: '🎭 Supporter Role',
          value: `<@&${config.supporterRoleId}>`,
          inline: true
        });
      }

      if (config.supportChannelId) {
        embed.addFields({
          name: '📢 Support Channel',
          value: `<#${config.supportChannelId}>`,
          inline: true
        });
      }

      if (config.tempVoiceChannelId) {
        embed.addFields({
          name: '🔊 TempVoice Channel',
          value: `<#${config.tempVoiceChannelId}>`,
          inline: true
        });
      }

      await message.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom čitanja konfiguracije.');
      await message.reply({ embeds: [embed] });
    }
  }
};
