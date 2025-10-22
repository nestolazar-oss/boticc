const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed, successEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { isWhitelisted } = require('../../utils/whitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banuj korisnika sa servera')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojeg želiš da banuješ')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog za ban')
        .setRequired(false)
    )
    .addIntegerOption(option =>
      option.setName('dani')
        .setDescription('Broj dana poruka za brisanje (0-7)')
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    if (!isWhitelisted(interaction.member)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', interaction.user)],
        ephemeral: true 
      });
    }

    const target = interaction.options.getUser('korisnik');
    const razlog = interaction.options.getString('razlog') || 'Razlog nije naveden';
    const dani = interaction.options.getInteger('dani') || 0;

    const member = interaction.guild.members.cache.get(target.id);

    if (!member) {
      return interaction.reply({ 
        embeds: [errorEmbed('Korisnik nije pronađen na serveru.', interaction.user)],
        ephemeral: true 
      });
    }

    if (member.id === interaction.user.id) {
      return interaction.reply({ 
        embeds: [errorEmbed('Ne možeš banovati sam/a sebe!', interaction.user)],
        ephemeral: true 
      });
    }

    if (member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ 
        embeds: [errorEmbed('Ne možeš banovati korisnika sa istom ili višom rolom!', interaction.user)],
        ephemeral: true 
      });
    }

    try {
      await member.send({ 
        embeds: [createEmbed('error', {
          title: '🔨 Banovan/a si',
          description: `Banovan/a si sa servera **${interaction.guild.name}**`,
          fields: [
            { name: 'Razlog', value: razlog, inline: true },
            { name: 'Moderator', value: interaction.user.tag, inline: true }
          ]
        })] 
      }).catch(() => {});

      await member.ban({ 
        deleteMessageSeconds: dani * 24 * 60 * 60,
        reason: `${razlog} - Banovan/a od ${interaction.user.tag}` 
      });

      const embed = createEmbed('error', {
        title: '🔨 Korisnik banovan',
        fields: [
          { name: 'Korisnik', value: `${target.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.toString(), inline: true },
          { name: 'Razlog', value: razlog, inline: false },
          { name: 'Obrisano poruka', value: `Poslednjih ${dani} dana`, inline: true }
        ],
        thumbnail: target.displayAvatarURL(),
        user: interaction.user
      });

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      console.error('Greška pri banovanju:', error);
      await interaction.reply({ 
        embeds: [errorEmbed('Došlo je do greške pri banovanju korisnika.', interaction.user)],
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
      return message.reply({ embeds: [errorEmbed('Molim te označi korisnika koga želiš da banuješ!', message.author)] });
    }

    const razlog = args.slice(1).join(' ') || 'Razlog nije naveden';
    const member = message.guild.members.cache.get(target.id);

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Korisnik nije pronađen na serveru.', message.author)] });
    }

    if (member.id === message.author.id) {
      return message.reply({ embeds: [errorEmbed('Ne možeš banovati sam/a sebe!', message.author)] });
    }

    if (member.roles.highest.position >= message.member.roles.highest.position) {
      return message.reply({ embeds: [errorEmbed('Ne možeš banovati korisnika sa istom ili višom rolom!', message.author)] });
    }

    try {
      await member.send({ 
        embeds: [createEmbed('error', {
          title: '🔨 Banovan/a si',
          description: `Banovan/a si sa servera **${message.guild.name}**`,
          fields: [
            { name: 'Razlog', value: razlog, inline: true },
            { name: 'Moderator', value: message.author.tag, inline: true }
          ]
        })] 
      }).catch(() => {});

      await member.ban({ 
        deleteMessageSeconds: 0,
        reason: `${razlog} - Banovan/a od ${message.author.tag}` 
      });

      const embed = createEmbed('error', {
        title: '🔨 Korisnik banovan',
        fields: [
          { name: 'Korisnik', value: `${target.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: message.author.toString(), inline: true },
          { name: 'Razlog', value: razlog, inline: false }
        ],
        thumbnail: target.displayAvatarURL(),
        user: message.author
      });

      await message.reply({ embeds: [embed] });

    } catch (error) {
      console.error('Greška pri banovanju:', error);
      await message.reply({ embeds: [errorEmbed('Došlo je do greške pri banovanju korisnika.', message.author)] });
    }
  }
};
