const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const { getRandomGif } = require('../../utils/gifs');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ship')
    .setDescription('Proveri kompatibilnost dva korisnika')
    .addUserOption(option =>
      option.setName('korisnik1')
        .setDescription('Prvi korisnik')
        .setRequired(true)
    )
    .addUserOption(option =>
      option.setName('korisnik2')
        .setDescription('Drugi korisnik')
        .setRequired(false)
    ),

  async execute(interaction) {
    const user1 = interaction.options.getUser('korisnik1');
    const user2 = interaction.options.getUser('korisnik2') || interaction.user;

    const percentage = calculateShipPercentage(user1.id, user2.id);
    const shipName = createShipName(user1.username, user2.username);
    const message = getShipMessage(percentage);

    const progressBar = createProgressBar(percentage);

    const embed = createEmbed('fun', {
      title: '💕 Ship Meter',
      description: `${user1} ❤️ ${user2}\n\n**Ship Name:** ${shipName}\n\n${progressBar}\n**${percentage}%** - ${message}`,
      image: getRandomGif('ship'),
      user: interaction.user
    });

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    const user1 = message.mentions.users.first();
    const user2 = message.mentions.users.size > 1 
      ? message.mentions.users.at(1) 
      : message.author;

    if (!user1) {
      return message.reply({ 
        embeds: [createEmbed('error', {
          title: '❌ Greška',
          description: 'Molim te označi barem jednog korisnika!',
          user: message.author
        })] 
      });
    }

    const percentage = calculateShipPercentage(user1.id, user2.id);
    const shipName = createShipName(user1.username, user2.username);
    const messageText = getShipMessage(percentage);

    const progressBar = createProgressBar(percentage);

    const embed = createEmbed('fun', {
      title: '💕 Ship Meter',
      description: `${user1} ❤️ ${user2}\n\n**Ship Name:** ${shipName}\n\n${progressBar}\n**${percentage}%** - ${messageText}`,
      image: getRandomGif('ship'),
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};

function calculateShipPercentage(id1, id2) {
  const combined = id1 < id2 ? id1 + id2 : id2 + id1;
  let hash = 0;
  
  for (let i = 0; i < combined.length; i++) {
    hash = ((hash << 5) - hash) + combined.charCodeAt(i);
    hash = hash & hash;
  }
  
  return Math.abs(hash % 101);
}

function createShipName(name1, name2) {
  const half1 = name1.slice(0, Math.ceil(name1.length / 2));
  const half2 = name2.slice(Math.floor(name2.length / 2));
  return half1 + half2;
}

function getShipMessage(percentage) {
  if (percentage < 20) return 'Baš slaba hemija... 💔';
  if (percentage < 40) return 'Možda kao prijatelji? 🤝';
  if (percentage < 60) return 'Ima neke veze! 😊';
  if (percentage < 80) return 'Odlična hemija! 💖';
  if (percentage < 95) return 'Savršeno uklapanje! 💝';
  return 'Napraveni jedno za drugo! 💞✨';
}

function createProgressBar(percentage) {
  const filled = Math.floor(percentage / 10);
  const empty = 10 - filled;
  return '█'.repeat(filled) + '░'.repeat(empty) + ` ${percentage}%`;
}
