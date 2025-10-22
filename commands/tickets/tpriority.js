import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('tpriority')
    .setDescription('Postavlja prioritet ticketa')
    .addStringOption(option =>
      option.setName('prioritet')
        .setDescription('Prioritet ticketa')
        .setRequired(true)
        .addChoices(
          { name: '🔴 Visok', value: 'high' },
          { name: '🟡 Srednji', value: 'medium' },
          { name: '🟢 Nizak', value: 'low' }
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!interaction.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const priority = interaction.options.getString('prioritet');

    const priorityEmojis = {
      high: '🔴',
      medium: '🟡',
      low: '🟢'
    };

    const priorityNames = {
      high: 'Visok',
      medium: 'Srednji',
      low: 'Nizak'
    };

    const emoji = priorityEmojis[priority];
    const name = priorityNames[priority];

    try {
      const topic = `${emoji} Prioritet: ${name} | Postavljen od ${interaction.user.tag}`;
      await interaction.channel.setTopic(topic);

      const embed = successEmbed(
        'Prioritet Postavljen',
        `Prioritet ticketa postavljen na **${emoji} ${name}**.`
      );

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom postavljanja prioriteta.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!message.channel.name.startsWith('ticket-')) {
      const embed = errorEmbed('Greška', 'Ova komanda može biti korišćena samo u ticket kanalima.');
      return await message.reply({ embeds: [embed] });
    }

    const embed = errorEmbed(
      'Greška',
      'Tpriority komandu možeš koristiti samo sa slash komandama (`/tpriority`).'
    );
    await message.reply({ embeds: [embed] });
  }
};
