const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getRandomGif } = require('../../utils/gifs');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kiss')
    .setDescription('Poljubi nekog')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik koga želiš da poljubiš')
        .setRequired(true)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('korisnik');
    
    if (target.id === interaction.user.id) {
      return interaction.reply({ 
        embeds: [createEmbed('fun', {
          description: `${interaction.user} je poljubio/la sam/a sebe... malo čudno ali ok! 😘`,
          image: getRandomGif('kiss')
        })] 
      });
    }

    const embed = createEmbed('fun', {
      description: `${interaction.user} je poljubio/la ${target}! 💋`,
      image: getRandomGif('kiss'),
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
          description: 'Molim te označi korisnika koga želiš da poljubiš!',
          user: message.author
        })] 
      });
    }

    if (target.id === message.author.id) {
      return message.reply({ 
        embeds: [createEmbed('fun', {
          description: `${message.author} je poljubio/la sam/a sebe... malo čudno ali ok! 😘`,
          image: getRandomGif('kiss')
        })] 
      });
    }

    const embed = createEmbed('fun', {
      description: `${message.author} je poljubio/la ${target}! 💋`,
      image: getRandomGif('kiss'),
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};
