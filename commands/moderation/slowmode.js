import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';

export default {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Postavlja slow mode u kanalu')
    .addIntegerOption(option =>
      option.setName('sekundi')
        .setDescription('Vreme između poruka u sekundama (0 da isključiš)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(21600)
    )
    .addChannelOption(option =>
      option.setName('kanal')
        .setDescription('Kanal (opciono, default je trenutni)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const seconds = interaction.options.getInteger('sekundi');
    const channel = interaction.options.getChannel('kanal') || interaction.channel;

    if (!channel.isTextBased()) {
      const embed = errorEmbed('Greška', 'Slow mode može biti postavljen samo u tekstualnim kanalima.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    try {
      await channel.setRateLimitPerUser(seconds);

      if (seconds === 0) {
        const embed = successEmbed(
          'Slow Mode Isključen',
          `Slow mode je isključen u ${channel}.`
        );
        await interaction.reply({ embeds: [embed] });
      } else {
        const timeStr = formatTime(seconds);
        const embed = successEmbed(
          'Slow Mode Postavljen',
          `Slow mode u ${channel} postavljen na **${timeStr}**.`
        );
        await interaction.reply({ embeds: [embed] });
      }
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom postavljanja slow mode-a.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.slowmode <sekundi> [#kanal]`');
      return await message.reply({ embeds: [embed] });
    }

    const seconds = parseInt(args[0]);

    if (isNaN(seconds) || seconds < 0 || seconds > 21600) {
      const embed = errorEmbed('Greška', 'Vreme mora biti između 0 i 21600 sekundi (6 sati).');
      return await message.reply({ embeds: [embed] });
    }

    let channel = message.channel;

    if (args.length > 1) {
      const channelMatch = args[1].match(/^<#(\d+)>$/);
      if (channelMatch) {
        const channelId = channelMatch[1];
        channel = message.guild.channels.cache.get(channelId);
        if (!channel) {
          const embed = errorEmbed('Greška', 'Kanal nije pronađen.');
          return await message.reply({ embeds: [embed] });
        }
      }
    }

    if (!channel.isTextBased()) {
      const embed = errorEmbed('Greška', 'Slow mode može biti postavljen samo u tekstualnim kanalima.');
      return await message.reply({ embeds: [embed] });
    }

    try {
      await channel.setRateLimitPerUser(seconds);

      if (seconds === 0) {
        const embed = successEmbed(
          'Slow Mode Isključen',
          `Slow mode je isključen u ${channel}.`
        );
        await message.reply({ embeds: [embed] });
      } else {
        const timeStr = formatTime(seconds);
        const embed = successEmbed(
          'Slow Mode Postavljen',
          `Slow mode u ${channel} postavljen na **${timeStr}**.`
        );
        await message.reply({ embeds: [embed] });
      }
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom postavljanja slow mode-a.');
      await message.reply({ embeds: [embed] });
    }
  }
};

function formatTime(seconds) {
  if (seconds < 60) return `${seconds} sekundi`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minuta`;
  return `${Math.floor(seconds / 3600)} sati`;
}
