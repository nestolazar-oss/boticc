const { SlashCommandBuilder } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');

const choices = ['kamen', 'papir', 'makaze'];
const emojis = {
  'kamen': '🪨',
  'papir': '📄',
  'makaze': '✂️'
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Igraj kamen, papir, makaze sa botom')
    .addStringOption(option =>
      option.setName('izbor')
        .setDescription('Tvoj izbor')
        .setRequired(true)
        .addChoices(
          { name: '🪨 Kamen', value: 'kamen' },
          { name: '📄 Papir', value: 'papir' },
          { name: '✂️ Makaze', value: 'makaze' }
        )
    ),

  async execute(interaction) {
    const userChoice = interaction.options.getString('izbor');
    const botChoice = choices[Math.floor(Math.random() * choices.length)];

    const result = determineWinner(userChoice, botChoice);

    let color = 'default';
    if (result === 'win') color = 'success';
    if (result === 'lose') color = 'error';
    if (result === 'tie') color = 'warning';

    const embed = createEmbed(color, {
      title: '🎮 Kamen, Papir, Makaze',
      fields: [
        { name: 'Tvoj izbor', value: `${emojis[userChoice]} ${capitalize(userChoice)}`, inline: true },
        { name: 'Bot izbor', value: `${emojis[botChoice]} ${capitalize(botChoice)}`, inline: true },
        { name: 'Rezultat', value: getResultText(result), inline: false }
      ],
      user: interaction.user
    });

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    const userChoice = args[0]?.toLowerCase();

    if (!userChoice || !choices.includes(userChoice)) {
      return message.reply({ 
        embeds: [createEmbed('error', {
          title: '❌ Greška',
          description: 'Molim te izaberi: `kamen`, `papir` ili `makaze`!',
          user: message.author
        })]
      });
    }

    const botChoice = choices[Math.floor(Math.random() * choices.length)];
    const result = determineWinner(userChoice, botChoice);

    let color = 'default';
    if (result === 'win') color = 'success';
    if (result === 'lose') color = 'error';
    if (result === 'tie') color = 'warning';

    const embed = createEmbed(color, {
      title: '🎮 Kamen, Papir, Makaze',
      fields: [
        { name: 'Tvoj izbor', value: `${emojis[userChoice]} ${capitalize(userChoice)}`, inline: true },
        { name: 'Bot izbor', value: `${emojis[botChoice]} ${capitalize(botChoice)}`, inline: true },
        { name: 'Rezultat', value: getResultText(result), inline: false }
      ],
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};

function determineWinner(user, bot) {
  if (user === bot) return 'tie';
  
  if (
    (user === 'kamen' && bot === 'makaze') ||
    (user === 'papir' && bot === 'kamen') ||
    (user === 'makaze' && bot === 'papir')
  ) {
    return 'win';
  }
  
  return 'lose';
}

function getResultText(result) {
  switch (result) {
    case 'win':
      return '🎉 Pobedio/la si!';
    case 'lose':
      return '😔 Izgubio/la si!';
    case 'tie':
      return '🤝 Nerešeno!';
    default:
      return '';
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
