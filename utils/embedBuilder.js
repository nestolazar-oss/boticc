const { EmbedBuilder } = require('discord.js');
const config = require('../config.json');

function createEmbed(type = 'default', data = {}) {
  const embed = new EmbedBuilder()
    .setColor(config.colors[type] || config.colors.default)
    .setTimestamp();

  if (data.title) embed.setTitle(data.title);
  if (data.description) embed.setDescription(data.description);
  if (data.author) embed.setAuthor(data.author);
  if (data.footer) {
    embed.setFooter(data.footer);
  } else if (data.user) {
    embed.setFooter({ 
      text: `Zahtevano od ${data.user.username}`,
      iconURL: data.user.displayAvatarURL({ dynamic: true })
    });
  }
  if (data.thumbnail) embed.setThumbnail(data.thumbnail);
  if (data.image) embed.setImage(data.image);
  if (data.fields) embed.addFields(data.fields);
  if (data.url) embed.setURL(data.url);

  return embed;
}

function successEmbed(description, user = null) {
  return createEmbed('success', {
    title: '✅ Uspešno',
    description,
    user
  });
}

function errorEmbed(description, user = null) {
  return createEmbed('error', {
    title: '❌ Greška',
    description,
    user
  });
}

function warningEmbed(description, user = null) {
  return createEmbed('warning', {
    title: '⚠️ Upozorenje',
    description,
    user
  });
}

function infoEmbed(description, user = null) {
  return createEmbed('info', {
    title: 'ℹ️ Informacija',
    description,
    user
  });
}

module.exports = {
  createEmbed,
  successEmbed,
  errorEmbed,
  warningEmbed,
  infoEmbed
};
