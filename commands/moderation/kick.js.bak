const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { isWhitelisted } = require('../../utils/whitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Izbaci korisnika sa servera')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojeg želiš da izbaciš')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog za izbacivanje')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction) {
    if (!isWhitelisted(interaction.member)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', interaction.user)],
        ephemeral: true 
      });
    }

    const target = interaction.options.getUser('korisnik');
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
        embeds: [errorEmbed('Ne možeš izbaciti sam/a sebe!', interaction.user)],
        ephemeral: true 
      });
    }

    if (member.roles.highest.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ 
        embeds: [errorEmbed('Ne možeš izbaciti korisnika sa istom ili višom rolom!', interaction.user)],
        ephemeral: true 
      });
    }

    try {
      await member.send({ 
        embeds: [createEmbed('warning', {
          title: '👢 Izbačen/a si',
          description: `Izbačen/a si sa servera **${interaction.guild.name}**`,
          fields: [
            { name: 'Razlog', value: razlog, inline: true },
            { name: 'Moderator', value: interaction.user.tag, inline: true }
          ]
        })] 
      }).catch(() => {});

      await member.kick(`${razlog} - Izbačen/a od ${interaction.user.tag}`);

      const embed = createEmbed('warning', {
        title: '👢 Korisnik izbačen',
        fields: [
          { name: 'Korisnik', value: `${target.tag} (${target.id})`, inline: true },
          { name: 'Moderator', value: interaction.user.toString(), inline: true },
          { name: 'Razlog', value: razlog, inline: false }
        ],
        thumbnail: target.displayAvatarURL(),
        user: interaction.user
      });

      await interaction.reply({ embeds: [embed] });

    } catch (error) {
      console.error('Greška pri izbacivanju:', error);
      await interaction.reply({ 
        embeds: [errorEmbed('Došlo je do greške pri izbacivanju korisnika.', interaction.user)],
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
      return message.reply({ embeds: [errorEmbed('Molim te označi korisnika koga želiš da izbaciš!', message.author)] });
    }

    const razlog = args.slice(1).join(' ') || 'Razlog nije naveden';
    const member = message.guild.members.cache.get(target.id);

    if (!member) {
      return message.reply({ embeds: [errorEmbed('Korisnik nije pronađen na serveru.', message.author)] });
    }

    if (member.id === message.author.id) {
      return message.reply({ embeds: [errorEmbed('Ne možeš izbaciti sam/a sebe!', message.author)] });
    }

    if (member.roles.highest.position >= message.member.roles.highest.position) {
      return message.reply({ embeds: [errorEmbed('Ne možeš izbaciti korisnika sa istom ili višom rolom!', message.author)] });
    }

    try {
      await member.send({ 
        embeds: [createEmbed('warning', {
          title: '👢 Izbačen/a si',
          description: `Izbačen/a si sa servera **${message.guild.name}**`,
          fields: [
            { name: 'Razlog', value: razlog, inline: true },
            { name: 'Moderator', value: message.author.tag, inline: true }
          ]
        })] 
      }).catch(() => {});

      await member.kick(`${razlog} - Izbačen/a od ${message.author.tag}`);

      const embed = createEmbed('warning', {
        title: '👢 Korisnik izbačen',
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
      console.error('Greška pri izbacivanju:', error);
      await message.reply({ embeds: [errorEmbed('Došlo je do greške pri izbacivanju korisnika.', message.author)] });
    }
  }
};
