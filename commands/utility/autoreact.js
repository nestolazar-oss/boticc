import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const autoreactManager = new DataManager('data/autoreacts.json');

export default {
  data: new SlashCommandBuilder()
    .setName('autoreact')
    .setDescription('Postavlja automatske reakcije na poruke u kanalu')
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Dodaje autoreact u kanal')
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Kanal za autoreact')
            .setRequired(true)
        )
        .addStringOption(option =>
          option.setName('emoji')
            .setDescription('Emoji koji će se automatski dodavati (razdvojeni zarezima)')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Uklanja autoreact iz kanala')
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Kanal iz kojeg želiš ukloniti autoreact')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('Prikazuje sve postavljene autoreact kanale')
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'add') {
      const channel = interaction.options.getChannel('kanal');
      const emojiStr = interaction.options.getString('emoji');
      const emojis = emojiStr.split(',').map(e => e.trim());

      const autoreacts = autoreactManager.getData() || {};
      autoreacts[channel.id] = {
        channelId: channel.id,
        channelName: channel.name,
        emojis: emojis,
        guildId: interaction.guild.id
      };
      autoreactManager.saveData(autoreacts);

      const embed = successEmbed(
        `Autoreact postavljen za ${channel}`,
        `Poruke u ${channel} će automatski dobijati reakcije: ${emojis.join(' ')}`
      );
      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'remove') {
      const channel = interaction.options.getChannel('kanal');
      const autoreacts = autoreactManager.getData() || {};

      if (!autoreacts[channel.id]) {
        const embed = errorEmbed(
          'Greška',
          `Kanal ${channel} nema postavljene autoreact reakcije.`
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      delete autoreacts[channel.id];
      autoreactManager.saveData(autoreacts);

      const embed = successEmbed(
        'Autoreact uklonjen',
        `Autoreact za ${channel} je uspešno uklonjen.`
      );
      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'list') {
      const autoreacts = autoreactManager.getData() || {};
      const guildAutoreacts = Object.values(autoreacts).filter(ar => ar.guildId === interaction.guild.id);

      if (guildAutoreacts.length === 0) {
        const embed = errorEmbed(
          'Nema autoreact kanala',
          'Trenutno nema postavljenih autoreact kanala na ovom serveru.'
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const description = guildAutoreacts.map(ar => 
        `<#${ar.channelId}> - ${ar.emojis.join(' ')}`
      ).join('\n');

      const embed = createEmbed(
        'Autoreact Lista',
        description,
        'info'
      );
      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const subcommand = args[0]?.toLowerCase();

    if (!subcommand || !['add', 'remove', 'list'].includes(subcommand)) {
      const embed = errorEmbed(
        'Greška',
        'Upotreba: `.autoreact add <#kanal> <emoji1,emoji2>` ili `.autoreact remove <#kanal>` ili `.autoreact list`'
      );
      return await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'list') {
      const autoreacts = autoreactManager.getData() || {};
      const guildAutoreacts = Object.values(autoreacts).filter(ar => ar.guildId === message.guild.id);

      if (guildAutoreacts.length === 0) {
        const embed = errorEmbed(
          'Nema autoreact kanala',
          'Trenutno nema postavljenih autoreact kanala na ovom serveru.'
        );
        return await message.reply({ embeds: [embed] });
      }

      const description = guildAutoreacts.map(ar => 
        `<#${ar.channelId}> - ${ar.emojis.join(' ')}`
      ).join('\n');

      const embed = createEmbed(
        'Autoreact Lista',
        description,
        'info'
      );
      return await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'add') {
      const channelMatch = args[1]?.match(/^<#(\d+)>$/);
      if (!channelMatch) {
        const embed = errorEmbed('Greška', 'Molim te označi kanal. Upotreba: `.autoreact add <#kanal> <emoji1,emoji2>`');
        return await message.reply({ embeds: [embed] });
      }

      const channelId = channelMatch[1];
      const channel = message.guild.channels.cache.get(channelId);

      if (!channel) {
        const embed = errorEmbed('Greška', 'Kanal nije pronađen.');
        return await message.reply({ embeds: [embed] });
      }

      const emojiStr = args.slice(2).join(' ');
      if (!emojiStr) {
        const embed = errorEmbed('Greška', 'Molim te navedi emoji. Upotreba: `.autoreact add <#kanal> <emoji1,emoji2>`');
        return await message.reply({ embeds: [embed] });
      }

      const emojis = emojiStr.split(',').map(e => e.trim());

      const autoreacts = autoreactManager.getData() || {};
      autoreacts[channel.id] = {
        channelId: channel.id,
        channelName: channel.name,
        emojis: emojis,
        guildId: message.guild.id
      };
      autoreactManager.saveData(autoreacts);

      const embed = successEmbed(
        `Autoreact postavljen za ${channel}`,
        `Poruke u ${channel} će automatski dobijati reakcije: ${emojis.join(' ')}`
      );
      await message.reply({ embeds: [embed] });
    }

    if (subcommand === 'remove') {
      const channelMatch = args[1]?.match(/^<#(\d+)>$/);
      if (!channelMatch) {
        const embed = errorEmbed('Greška', 'Molim te označi kanal. Upotreba: `.autoreact remove <#kanal>`');
        return await message.reply({ embeds: [embed] });
      }

      const channelId = channelMatch[1];
      const channel = message.guild.channels.cache.get(channelId);

      if (!channel) {
        const embed = errorEmbed('Greška', 'Kanal nije pronađen.');
        return await message.reply({ embeds: [embed] });
      }

      const autoreacts = autoreactManager.getData() || {};

      if (!autoreacts[channel.id]) {
        const embed = errorEmbed(
          'Greška',
          `Kanal ${channel} nema postavljene autoreact reakcije.`
        );
        return await message.reply({ embeds: [embed] });
      }

      delete autoreacts[channel.id];
      autoreactManager.saveData(autoreacts);

      const embed = successEmbed(
        'Autoreact uklonjen',
        `Autoreact za ${channel} je uspešno uklonjen.`
      );
      await message.reply({ embeds: [embed] });
    }
  }
};
