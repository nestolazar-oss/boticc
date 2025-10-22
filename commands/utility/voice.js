import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('voice')
    .setDescription('Prikazuje informacije o voice kanalima na serveru')
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('Prikazuje sve voice kanale')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('stats')
        .setDescription('Prikazuje statistike voice kanala')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('who')
        .setDescription('Prikazuje ko je u kom voice kanalu')
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'list') {
      const voiceChannels = interaction.guild.channels.cache.filter(
        c => c.isVoiceBased()
      );

      if (voiceChannels.size === 0) {
        const embed = errorEmbed('Greška', 'Nema voice kanala na ovom serveru.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const channelList = voiceChannels
        .sort((a, b) => a.position - b.position)
        .map(c => `${c} - ${c.members.size} korisnika`)
        .join('\n');

      const embed = createEmbed(
        '🔊 Voice Kanali',
        channelList,
        'info'
      );
      embed.addFields({ name: 'Ukupno', value: `${voiceChannels.size} kanala`, inline: true });

      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'stats') {
      const voiceChannels = interaction.guild.channels.cache.filter(c => c.isVoiceBased());
      const totalUsers = voiceChannels.reduce((acc, c) => acc + c.members.size, 0);
      const activeChannels = voiceChannels.filter(c => c.members.size > 0).size;

      const embed = createEmbed('📊 Voice Statistike', '', 'info');
      embed.addFields(
        { name: '🔊 Ukupno kanala', value: `${voiceChannels.size}`, inline: true },
        { name: '✅ Aktivnih kanala', value: `${activeChannels}`, inline: true },
        { name: '👥 Ukupno korisnika', value: `${totalUsers}`, inline: true }
      );

      const mostPopular = voiceChannels
        .filter(c => c.members.size > 0)
        .sort((a, b) => b.members.size - a.members.size)
        .first();

      if (mostPopular) {
        embed.addFields({
          name: '🏆 Najpopularniji kanal',
          value: `${mostPopular} (${mostPopular.members.size} korisnika)`,
          inline: false
        });
      }

      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'who') {
      const voiceChannels = interaction.guild.channels.cache.filter(
        c => c.isVoiceBased() && c.members.size > 0
      );

      if (voiceChannels.size === 0) {
        const embed = errorEmbed('Greška', 'Niko trenutno nije u voice kanalima.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('👥 Ko je u voice kanalima', '', 'info');

      voiceChannels.forEach(channel => {
        const members = channel.members.map(m => m.user.username).join(', ');
        embed.addFields({
          name: `${channel.name} (${channel.members.size})`,
          value: members,
          inline: false
        });
      });

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const subcommand = args[0]?.toLowerCase() || 'list';

    if (!['list', 'stats', 'who'].includes(subcommand)) {
      const embed = errorEmbed(
        'Greška',
        'Upotreba: `.voice [list|stats|who]`'
      );
      return await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'list') {
      const voiceChannels = message.guild.channels.cache.filter(
        c => c.isVoiceBased()
      );

      if (voiceChannels.size === 0) {
        const embed = errorEmbed('Greška', 'Nema voice kanala na ovom serveru.');
        return await message.reply({ embeds: [embed] });
      }

      const channelList = voiceChannels
        .sort((a, b) => a.position - b.position)
        .map(c => `${c} - ${c.members.size} korisnika`)
        .join('\n');

      const embed = createEmbed(
        '🔊 Voice Kanali',
        channelList,
        'info'
      );
      embed.addFields({ name: 'Ukupno', value: `${voiceChannels.size} kanala`, inline: true });

      await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'stats') {
      const voiceChannels = message.guild.channels.cache.filter(c => c.isVoiceBased());
      const totalUsers = voiceChannels.reduce((acc, c) => acc + c.members.size, 0);
      const activeChannels = voiceChannels.filter(c => c.members.size > 0).size;

      const embed = createEmbed('📊 Voice Statistike', '', 'info');
      embed.addFields(
        { name: '🔊 Ukupno kanala', value: `${voiceChannels.size}`, inline: true },
        { name: '✅ Aktivnih kanala', value: `${activeChannels}`, inline: true },
        { name: '👥 Ukupno korisnika', value: `${totalUsers}`, inline: true }
      );

      const mostPopular = voiceChannels
        .filter(c => c.members.size > 0)
        .sort((a, b) => b.members.size - a.members.size)
        .first();

      if (mostPopular) {
        embed.addFields({
          name: '🏆 Najpopularniji kanal',
          value: `${mostPopular} (${mostPopular.members.size} korisnika)`,
          inline: false
        });
      }

      await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'who') {
      const voiceChannels = message.guild.channels.cache.filter(
        c => c.isVoiceBased() && c.members.size > 0
      );

      if (voiceChannels.size === 0) {
        const embed = errorEmbed('Greška', 'Niko trenutno nije u voice kanalima.');
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed('👥 Ko je u voice kanalima', '', 'info');

      voiceChannels.forEach(channel => {
        const members = channel.members.map(m => m.user.username).join(', ');
        embed.addFields({
          name: `${channel.name} (${channel.members.size})`,
          value: members,
          inline: false
        });
      });

      await message.reply({ embeds: [embed] });
    }
  }
};
