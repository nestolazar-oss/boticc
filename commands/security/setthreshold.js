import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const securityConfig = new DataManager('security.json');

export default {
  data: new SlashCommandBuilder()
    .setName('setthreshold')
    .setDescription('Postavlja prag za bezbednosne akcije')
    .addStringOption(option =>
      option.setName('tip')
        .setDescription('Tip bezbednosne akcije')
        .setRequired(true)
        .addChoices(
          { name: 'Mention Spam', value: 'mention_spam' },
          { name: 'Message Spam', value: 'message_spam' },
          { name: 'Invite Spam', value: 'invite_spam' },
          { name: 'Link Spam', value: 'link_spam' }
        )
    )
    .addIntegerOption(option =>
      option.setName('prag')
        .setDescription('Broj poruka/pomena pre akcije')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(50)
    )
    .addIntegerOption(option =>
      option.setName('vreme')
        .setDescription('Vremenski period u sekundama')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(60)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (interaction.user.id !== interaction.guild.ownerId) {
      const embed = errorEmbed('Greška', 'Samo vlasnik servera može koristiti ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const type = interaction.options.getString('tip');
    const threshold = interaction.options.getInteger('prag');
    const timeWindow = interaction.options.getInteger('vreme');

    const data = securityConfig.getData() || {};
    if (!data[interaction.guild.id]) {
      data[interaction.guild.id] = {};
    }

    data[interaction.guild.id][type] = {
      threshold: threshold,
      timeWindow: timeWindow * 1000,
      enabled: true
    };

    securityConfig.saveData(data);

    const typeNames = {
      mention_spam: 'Mention Spam',
      message_spam: 'Message Spam',
      invite_spam: 'Invite Spam',
      link_spam: 'Link Spam'
    };

    const embed = successEmbed(
      'Prag Postavljen',
      `**${typeNames[type]}** prag postavljen:\n` +
      `• Akcija nakon **${threshold}** poruka/pomena\n` +
      `• Vremenski period: **${timeWindow}** sekundi`
    );

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    if (message.author.id !== message.guild.ownerId) {
      const embed = errorEmbed('Greška', 'Samo vlasnik servera može koristiti ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const embed = errorEmbed(
      'Greška',
      'Setthreshold komandu možeš koristiti samo sa slash komandama (`/setthreshold`).'
    );
    await message.reply({ embeds: [embed] });
  }
};
