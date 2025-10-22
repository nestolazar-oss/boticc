const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Prikazuje avatar korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiji avatar želiš da vidiš')
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('korisnik') || interaction.user;
    
    const embed = createEmbed('default', {
      title: `Avatar korisnika ${target.username}`,
      description: `[PNG](${target.displayAvatarURL({ extension: 'png', size: 4096 })}) | ` +
                   `[JPG](${target.displayAvatarURL({ extension: 'jpg', size: 4096 })}) | ` +
                   `[WEBP](${target.displayAvatarURL({ extension: 'webp', size: 4096 })})`,
      image: target.displayAvatarURL({ dynamic: true, size: 1024 }),
      user: interaction.user
    });

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    const target = message.mentions.users.first() || message.author;
    
    const embed = createEmbed('default', {
      title: `Avatar korisnika ${target.username}`,
      description: `[PNG](${target.displayAvatarURL({ extension: 'png', size: 4096 })}) | ` +
                   `[JPG](${target.displayAvatarURL({ extension: 'jpg', size: 4096 })}) | ` +
                   `[WEBP](${target.displayAvatarURL({ extension: 'webp', size: 4096 })})`,
      image: target.displayAvatarURL({ dynamic: true, size: 1024 }),
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};
