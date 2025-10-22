const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { isWhitelisted } = require('../../utils/whitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Stavi korisnika u timeout')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik koga želiš staviti u timeout')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('minuti')
        .setDescription('Broj minuta (1-40320)')
        .setMinValue(1)
        .setMaxValue(40320)
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog za timeout')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    if (!isWhitelisted(interaction.member)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', interaction.user)],
        ephemeral: true 
      });
    }

    const target = interaction.options.getUser('korisnik');
    const minutes = interaction.options.getInteger('minuti');
    const razlog = interaction.options.getString('razlog') || 'Razlog nije naveden';

    const member = interaction.guild.members.cache.get(target.id);

    if (!member) {
      return interaction.reply({ 
        embeds: [errorEmbed('Korisnik nije pronađen na serveru.', interaction.user)],
        ephemeral: true 
      });
    }

    if (member.id === interaction.user.id) {
      return interaction.reply({ 
        embeds: [errorEmbed('Ne možeš staviti sam/a sebe u timeout!', interaction.user)],
        ephemeral: true 
      });
    }

    if (member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ 
        embeds: [errorEmbed('Ne možeš staviti korisnika sa istom ili višom rolom u timeout!', interaction.user)],
        ephemeral: true 
      });
    }

    try {
      await member.timeout(minutes * 60 * 1000, razlog);

      const embed = createEmbed('warning', {
        title: '⏰ Korisnik stavljen u timeout',
        fields: [
          { name: 'Korisnik', value: `${target.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.toString(), inline: true },
          { name: 'Trajanje', value: `${minutes} minuta`, inline: true },
          { name: 'Razlog', value: razlog, inline: false },
          { name: 'Ističe', value: `<t:${Math.floor((Date.now() + minutes * 60 * 1000) / 1000)}:R>`, inline: false }
        ],
        thumbnail: target.displayAvatarURL(),
        user: interaction.user
      });

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      console.error('Greška pri timeout-u:', error);
      await interaction.reply({ 
        embeds: [errorEmbed('Došlo je do greške pri stavljanju korisnika u timeout.', interaction.user)],
        ephemeral: true 
      });
    }
  },

  async executePrefix(message, args) {
    if (!isWhitelisted(message.member)) {
      return message.reply({ embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', message.author)] });
    }

    const target = message.mentions.users.first();
    if (!target) {
      return message.reply({ embeds: [errorEmbed('Molim te označi korisnika!', message.author)] });
    }

    const minutes = parseInt(args[1]);
    if (isNaN(minutes) || minutes < 1 || minutes > 40320) {
      return message.reply({ embeds: [errorEmbed('Molim te navedi broj minuta između 1 i 40320!', message.author)] });
    }

    const razlog = args.slice(2).join(' ') || 'Razlog nije naveden';
    const member = message.guild.members.cache.get(target.id);

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Korisnik nije pronađen na serveru.', message.author)] });
    }

    if (member.id === message.author.id) {
      return message.reply({ embeds: [errorEmbed('Ne možeš staviti sam/a sebe u timeout!', message.author)] });
    }

    if (member.roles.highest.position >= message.member.roles.highest.position) {
      return message.reply({ embeds: [errorEmbed('Ne možeš staviti korisnika sa istom ili višom rolom u timeout!', message.author)] });
    }

    try {
      await member.timeout(minutes * 60 * 1000, razlog);

      const embed = createEmbed('warning', {
        title: '⏰ Korisnik stavljen u timeout',
        fields: [
          { name: 'Korisnik', value: `${target.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: message.author.toString(), inline: true },
          { name: 'Trajanje', value: `${minutes} minuta`, inline: true },
          { name: 'Razlog', value: razlog, inline: false },
          { name: 'Ističe', value: `<t:${Math.floor((Date.now() + minutes * 60 * 1000) / 1000)}:R>`, inline: false }
        ],
        thumbnail: target.displayAvatarURL(),
        user: message.author
      });

      await message.reply({ embeds: [embed] });

    } catch (error) {
      console.error('Greška pri timeout-u:', error);
      await message.reply({ embeds: [errorEmbed('Došlo je do greške pri stavljanju korisnika u timeout.', message.author)] });
    }
  }
};
