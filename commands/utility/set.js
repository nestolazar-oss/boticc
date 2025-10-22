const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embedBuilder');
const config = require('../../config.json');
const fs = require('fs-extra');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set')
    .setDescription('Postavi kanale za sisteme')
    .addSubcommand(subcommand =>
      subcommand
        .setName('tempvoice')
        .setDescription('Postavi TempVoice kanal')
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Glasovni kanal za TempVoice')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('support')
        .setDescription('Postavi Adrenalin Support kanal')
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Kanal za Adrenalin Support notifikacije')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('supportrole')
        .setDescription('Postavi Supporter rolu')
        .addRoleOption(option =>
          option.setName('rola')
            .setDescription('Supporter rola')
            .setRequired(true)
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Samo administratori mogu koristiti ovu komandu.', interaction.user)],
        ephemeral: true 
      });
    }

    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'tempvoice') {
      const channel = interaction.options.getChannel('kanal');
      
      config.channels.tempVoiceId = channel.id;
      await saveConfig();

      await interaction.reply({ 
        embeds: [successEmbed(`TempVoice kanal postavljen na ${channel}!`, interaction.user)]
      });
    }

    if (subcommand === 'support') {
      const channel = interaction.options.getChannel('kanal');
      
      config.channels.adrenalinSupportId = channel.id;
      await saveConfig();

      await interaction.reply({ 
        embeds: [successEmbed(`Adrenalin Support kanal postavljen na ${channel}!`, interaction.user)]
      });
    }

    if (subcommand === 'supportrole') {
      const role = interaction.options.getRole('rola');
      
      config.roles.supporterId = role.id;
      await saveConfig();

      await interaction.reply({ 
        embeds: [successEmbed(`Supporter rola postavljena na ${role}!`, interaction.user)]
      });
    }
  },

  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply({ embeds: [errorEmbed('Samo administratori mogu koristiti ovu komandu.', message.author)] });
    }

    const subcommand = args[0];

    if (subcommand === 'tempvoice') {
      const channel = message.mentions.channels.first();
      if (!channel) {
        return message.reply({ embeds: [errorEmbed('Molim te označi kanal!', message.author)] });
      }

      config.channels.tempVoiceId = channel.id;
      await saveConfig();

      await message.reply({ embeds: [successEmbed(`TempVoice kanal postavljen na ${channel}!`, message.author)] });
    }

    if (subcommand === 'support') {
      const channel = message.mentions.channels.first();
      if (!channel) {
        return message.reply({ embeds: [errorEmbed('Molim te označi kanal!', message.author)] });
      }

      config.channels.adrenalinSupportId = channel.id;
      await saveConfig();

      await message.reply({ embeds: [successEmbed(`Adrenalin Support kanal postavljen na ${channel}!`, message.author)] });
    }

    if (subcommand === 'supportrole') {
      const role = message.mentions.roles.first();
      if (!role) {
        return message.reply({ embeds: [errorEmbed('Molim te označi rolu!', message.author)] });
      }

      config.roles.supporterId = role.id;
      await saveConfig();

      await message.reply({ embeds: [successEmbed(`Supporter rola postavljena na ${role}!`, message.author)] });
    }
  }
};

async function saveConfig() {
  const configPath = path.join(__dirname, '../../config.json');
  await fs.writeJson(configPath, config, { spaces: 2 });
}
