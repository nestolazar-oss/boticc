const { SlashCommandBuilder, version } = require('discord.js');
const { createEmbed } = require('../../utils/embedBuilder');
const os = require('os');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('Prikazuje informacije o botu'),

  async execute(interaction) {
    const client = interaction.client;
    const uptime = formatUptime(client.uptime);
    const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

    const embed = createEmbed('default', {
      title: '🤖 Informacije o Botu',
      thumbnail: client.user.displayAvatarURL({ dynamic: true, size: 256 }),
      fields: [
        { name: '📛 Naziv', value: client.user.username, inline: true },
        { name: '🆔 ID', value: client.user.id, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '⏰ Uptime', value: uptime, inline: true },
        { name: '🌐 Serveri', value: client.guilds.cache.size.toString(), inline: true },
        { name: '👥 Korisnici', value: client.users.cache.size.toString(), inline: true },
        { name: '📝 Komande', value: client.commands.size.toString(), inline: true },
        { name: '💾 Memorija', value: `${memoryUsage} MB`, inline: true },
        { name: '🖥️ Platforma', value: os.platform(), inline: true },
        { name: '📚 Discord.js', value: `v${version}`, inline: true },
        { name: '🟢 Node.js', value: process.version, inline: true },
        { name: '🔌 Ping', value: `${client.ws.ping}ms`, inline: true }
      ],
      user: interaction.user
    });

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message) {
    const client = message.client;
    const uptime = formatUptime(client.uptime);
    const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

    const embed = createEmbed('default', {
      title: '🤖 Informacije o Botu',
      thumbnail: client.user.displayAvatarURL({ dynamic: true, size: 256 }),
      fields: [
        { name: '📛 Naziv', value: client.user.username, inline: true },
        { name: '🆔 ID', value: client.user.id, inline: true },
        { name: '📅 Kreiran', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '⏰ Uptime', value: uptime, inline: true },
        { name: '🌐 Serveri', value: client.guilds.cache.size.toString(), inline: true },
        { name: '👥 Korisnici', value: client.users.cache.size.toString(), inline: true },
        { name: '📝 Komande', value: client.commands.size.toString(), inline: true },
        { name: '💾 Memorija', value: `${memoryUsage} MB`, inline: true },
        { name: '🖥️ Platforma', value: os.platform(), inline: true },
        { name: '📚 Discord.js', value: `v${version}`, inline: true },
        { name: '🟢 Node.js', value: process.version, inline: true },
        { name: '🔌 Ping', value: `${client.ws.ping}ms`, inline: true }
      ],
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};

function formatUptime(uptime) {
  const days = Math.floor(uptime / 86400000);
  const hours = Math.floor(uptime / 3600000) % 24;
  const minutes = Math.floor(uptime / 60000) % 60;
  const seconds = Math.floor(uptime / 1000) % 60;

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}
