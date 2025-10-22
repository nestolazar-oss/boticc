const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getRandomGif } = require('../../utils/gifs');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hug')
    .setDescription('Zagrli nekog')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik koga želiš da zagrliš')
        .setRequired(true)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('korisnik');
    
    if (target.id === interaction.user.id) {
      return interaction.reply({ 
        embeds: [createEmbed('fun', {
          description: `${interaction.user} se zagrlio/la sam/a sebe! 🤗`,
          image: getRandomGif('hug')
        })] 
      });
    }

    const embed = createEmbed('fun', {
      description: `${interaction.user} je zagrlio/la ${target}! 💝`,
      image: getRandomGif('hug'),
      user: interaction.user
    });

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    const target = message.mentions.users.first();
    
    if (!target) {
      return message.reply({ 
        embeds: [createEmbed('error', {
          title: '❌ Greška',
          description: 'Molim te označi korisnika koga želiš da zagrliš!',
          user: message.author
        })] 
      });
    }

    if (target.id === message.author.id) {
      return message.reply({ 
        embeds: [createEmbed('fun', {
          description: `${message.author} se zagrlio/la sam/a sebe! 🤗`,
          image: getRandomGif('hug')
        })] 
      });
    }

    const embed = createEmbed('fun', {
      description: `${message.author} je zagrlio/la ${target}! 💝`,
      image: getRandomGif('hug'),
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};
