const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { isWhitelisted } = require('../../utils/whitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tpanel')
    .setDescription('Kreira ticket panel')
    .addStringOption(option =>
      option.setName('naslov')
        .setDescription('Naslov ticket panela')
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('opis')
        .setDescription('Opis ticket panela')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!isWhitelisted(interaction.member)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', interaction.user)],
        ephemeral: true 
      });
    }

    const title = interaction.options.getString('naslov') || '🎫 Ticket Sistem';
    const description = interaction.options.getString('opis') || 
      'Klikni na dugme ispod da otvoriš tiket i dobiješ pomoć od našeg tima!';

    const embed = createEmbed('default', {
      title: title,
      description: description,
      fields: [
        { 
          name: '📌 Kako otvoriti tiket?', 
          value: 'Klikni na **Otvori Tiket** dugme ispod', 
          inline: false 
        },
        { 
          name: '⏱️ Vreme odgovora', 
          value: 'Naš tim će odgovoriti što pre!', 
          inline: false 
        }
      ],
      thumbnail: interaction.guild.iconURL()
    });

    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_open')
          .setLabel('Otvori Tiket')
          .setEmoji('🎫')
          .setStyle(ButtonStyle.Primary)
      );

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ 
      embeds: [createEmbed('success', {
        title: '✅ Uspešno',
        description: 'Ticket panel je kreiran!',
        user: interaction.user
      })],
      ephemeral: true 
    });
  },

  async executePrefix(message, args) {
    if (!isWhitelisted(message.member)) {
      return message.reply({ embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', message.author)] });
    }

    const title = args.join(' ') || '🎫 Ticket Sistem';
    const description = 'Klikni na dugme ispod da otvoriš tiket i dobiješ pomoć od našeg tima!';

    const embed = createEmbed('default', {
      title: title,
      description: description,
      fields: [
        { 
          name: '📌 Kako otvoriti tiket?', 
          value: 'Klikni na **Otvori Tiket** dugme ispod', 
          inline: false 
        },
        { 
          name: '⏱️ Vreme odgovora', 
          value: 'Naš tim će odgovoriti što pre!', 
          inline: false 
        }
      ],
      thumbnail: message.guild.iconURL()
    });

    const row = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_open')
          .setLabel('Otvori Tiket')
          .setEmoji('🎫')
          .setStyle(ButtonStyle.Primary)
      );

    await message.channel.send({ embeds: [embed], components: [row] });
    await message.reply({ 
      embeds: [createEmbed('success', {
        title: '✅ Uspešno',
        description: 'Ticket panel je kreiran!',
        user: message.author
      })]
    });
  }
};
