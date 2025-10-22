import { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const suggestionsConfig = new DataManager('suggestions.json');

export default {
  data: new SlashCommandBuilder()
    .setName('suggestion')
    .setDescription('Sistem za predloge')
    .addSubcommand(subcommand =>
      subcommand
        .setName('send')
        .setDescription('Šalje predlog')
        .addStringOption(option =>
          option.setName('predlog')
            .setDescription('Tvoj predlog')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Postavlja kanal za predloge')
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Kanal gde će se slati predlozi')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('approve')
        .setDescription('Odobrava predlog')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('ID predloga')
            .setRequired(true)
        )
        .addStringOption(option =>
          option.setName('razlog')
            .setDescription('Razlog odobravanja (opciono)')
            .setRequired(false)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('deny')
        .setDescription('Odbija predlog')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('ID predloga')
            .setRequired(true)
        )
        .addStringOption(option =>
          option.setName('razlog')
            .setDescription('Razlog odbijanja (opciono)')
            .setRequired(false)
        )
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const config = suggestionsConfig.getData() || {};

    if (subcommand === 'setup') {
      if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const channel = interaction.options.getChannel('kanal');
      
      config[interaction.guild.id] = {
        channelId: channel.id,
        suggestions: {}
      };
      suggestionsConfig.saveData(config);

      const embed = successEmbed(
        'Suggestions Konfigurisan',
        `Kanal za predloge postavljen na ${channel}`
      );
      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'send') {
      const guildConfig = config[interaction.guild.id];

      if (!guildConfig || !guildConfig.channelId) {
        const embed = errorEmbed(
          'Greška',
          'Suggestions sistem nije konfigurisan. Administrator treba da koristi `/suggestion setup`.'
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const suggestion = interaction.options.getString('predlog');
      const channel = interaction.guild.channels.cache.get(guildConfig.channelId);

      if (!channel) {
        const embed = errorEmbed('Greška', 'Kanal za predloge nije pronađen.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('💡 Novi Predlog', suggestion, 'info');
      embed.setAuthor({
        name: interaction.user.username,
        iconURL: interaction.user.displayAvatarURL({ dynamic: true })
      });
      embed.addFields(
        { name: '👤 Korisnik', value: `${interaction.user}`, inline: true },
        { name: '📊 Status', value: '⏳ Na čekanju', inline: true }
      );
      embed.setFooter({ text: `ID: ${interaction.user.id}` });

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('suggestion_upvote')
            .setLabel('0')
            .setEmoji('👍')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId('suggestion_downvote')
            .setLabel('0')
            .setEmoji('👎')
            .setStyle(ButtonStyle.Secondary)
        );

      const suggestionMsg = await channel.send({ embeds: [embed], components: [row] });

      guildConfig.suggestions[suggestionMsg.id] = {
        authorId: interaction.user.id,
        suggestion: suggestion,
        upvotes: [],
        downvotes: [],
        status: 'pending'
      };
      suggestionsConfig.saveData(config);

      const successMsg = successEmbed(
        'Predlog Poslat',
        `Tvoj predlog je poslat u ${channel}!`
      );
      await interaction.reply({ embeds: [successMsg], ephemeral: true });
    }

    if (subcommand === 'approve' || subcommand === 'deny') {
      if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const messageId = interaction.options.getString('message_id');
      const reason = interaction.options.getString('razlog');
      
      const guildConfig = config[interaction.guild.id];
      if (!guildConfig) {
        const embed = errorEmbed('Greška', 'Suggestions sistem nije konfigurisan.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const suggestion = guildConfig.suggestions[messageId];
      if (!suggestion) {
        const embed = errorEmbed('Greška', 'Predlog nije pronađen.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const channel = interaction.guild.channels.cache.get(guildConfig.channelId);
      if (!channel) {
        const embed = errorEmbed('Greška', 'Kanal za predloge nije pronađen.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      try {
        const message = await channel.messages.fetch(messageId);
        const embed = message.embeds[0];

        const isApproved = subcommand === 'approve';
        const status = isApproved ? '✅ Odobren' : '❌ Odbijen';
        const color = isApproved ? '#43b581' : '#f04747';

        const newEmbed = createEmbed(embed.title, embed.description, isApproved ? 'success' : 'error');
        newEmbed.setAuthor(embed.author);
        newEmbed.setFooter(embed.footer);
        newEmbed.setColor(color);
        newEmbed.addFields(
          embed.fields[0],
          { name: '📊 Status', value: status, inline: true }
        );

        if (reason) {
          newEmbed.addFields({
            name: isApproved ? '✅ Razlog odobrenja' : '❌ Razlog odbijanja',
            value: reason,
            inline: false
          });
        }

        newEmbed.addFields({
          name: isApproved ? '✅ Odobrio' : '❌ Odbio',
          value: `${interaction.user}`,
          inline: true
        });

        await message.edit({ embeds: [newEmbed], components: [] });

        suggestion.status = isApproved ? 'approved' : 'denied';
        suggestionsConfig.saveData(config);

        const successMsg = successEmbed(
          'Uspešno',
          `Predlog je ${isApproved ? 'odobren' : 'odbijen'}.`
        );
        await interaction.reply({ embeds: [successMsg], ephemeral: true });
      } catch (error) {
        const embed = errorEmbed('Greška', 'Nije moguće pronaći poruku predloga.');
        await interaction.reply({ embeds: [embed], ephemeral: true });
      }
    }
  },

  async executePrefix(message, args) {
    const embed = errorEmbed(
      'Greška',
      'Suggestion komandu možeš koristiti samo sa slash komandama (`/suggestion send`).'
    );
    await message.reply({ embeds: [embed] });
  }
};
