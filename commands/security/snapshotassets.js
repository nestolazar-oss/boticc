import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const snapshots = new DataManager('snapshots.json');

export default {
  data: new SlashCommandBuilder()
    .setName('snapshotassets')
    .setDescription('Kreira snapshot server resursа (role, kanali, emoji)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (interaction.user.id !== interaction.guild.ownerId) {
      const embed = errorEmbed('Greška', 'Samo vlasnik servera može koristiti ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const guild = interaction.guild;

      const rolesSnapshot = guild.roles.cache.map(role => ({
        id: role.id,
        name: role.name,
        color: role.color,
        hoist: role.hoist,
        position: role.position,
        permissions: role.permissions.toArray(),
        mentionable: role.mentionable
      }));

      const channelsSnapshot = guild.channels.cache.map(channel => ({
        id: channel.id,
        name: channel.name,
        type: channel.type,
        position: channel.position,
        parentId: channel.parentId,
        permissionOverwrites: channel.permissionOverwrites?.cache.map(overwrite => ({
          id: overwrite.id,
          type: overwrite.type,
          allow: overwrite.allow.toArray(),
          deny: overwrite.deny.toArray()
        }))
      }));

      const emojisSnapshot = guild.emojis.cache.map(emoji => ({
        id: emoji.id,
        name: emoji.name,
        animated: emoji.animated,
        url: emoji.url
      }));

      const snapshot = {
        guildId: guild.id,
        guildName: guild.name,
        createdAt: Date.now(),
        createdBy: interaction.user.id,
        roles: rolesSnapshot,
        channels: channelsSnapshot,
        emojis: emojisSnapshot
      };

      const data = snapshots.getData() || {};
      if (!data[guild.id]) {
        data[guild.id] = [];
      }

      data[guild.id].push(snapshot);

      if (data[guild.id].length > 10) {
        data[guild.id].shift();
      }

      snapshots.saveData(data);

      const embed = successEmbed(
        '📸 Snapshot Kreiran',
        `Server resursi su sačuvani.\n\n` +
        `**📊 Sačuvano:**\n` +
        `• ${rolesSnapshot.length} rola\n` +
        `• ${channelsSnapshot.length} kanala\n` +
        `• ${emojisSnapshot.length} emoji\n\n` +
        `**🕐 Vreme:** <t:${Math.floor(snapshot.createdAt / 1000)}:F>\n` +
        `**💾 Ukupno snapshota:** ${data[guild.id].length}/10`
      );

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom kreiranja snapshota.');
      await interaction.editReply({ embeds: [embed] });
    }
  },

  async executePrefix(message) {
    if (message.author.id !== message.guild.ownerId) {
      const embed = errorEmbed('Greška', 'Samo vlasnik servera može koristiti ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const loadingMsg = await message.reply('📸 Kreiram snapshot...');

    try {
      const guild = message.guild;

      const rolesSnapshot = guild.roles.cache.map(role => ({
        id: role.id,
        name: role.name,
        color: role.color,
        hoist: role.hoist,
        position: role.position,
        permissions: role.permissions.toArray(),
        mentionable: role.mentionable
      }));

      const channelsSnapshot = guild.channels.cache.map(channel => ({
        id: channel.id,
        name: channel.name,
        type: channel.type,
        position: channel.position,
        parentId: channel.parentId,
        permissionOverwrites: channel.permissionOverwrites?.cache.map(overwrite => ({
          id: overwrite.id,
          type: overwrite.type,
          allow: overwrite.allow.toArray(),
          deny: overwrite.deny.toArray()
        }))
      }));

      const emojisSnapshot = guild.emojis.cache.map(emoji => ({
        id: emoji.id,
        name: emoji.name,
        animated: emoji.animated,
        url: emoji.url
      }));

      const snapshot = {
        guildId: guild.id,
        guildName: guild.name,
        createdAt: Date.now(),
        createdBy: message.author.id,
        roles: rolesSnapshot,
        channels: channelsSnapshot,
        emojis: emojisSnapshot
      };

      const data = snapshots.getData() || {};
      if (!data[guild.id]) {
        data[guild.id] = [];
      }

      data[guild.id].push(snapshot);

      if (data[guild.id].length > 10) {
        data[guild.id].shift();
      }

      snapshots.saveData(data);

      const embed = successEmbed(
        '📸 Snapshot Kreiran',
        `Server resursi su sačuvani.\n\n` +
        `**📊 Sačuvano:**\n` +
        `• ${rolesSnapshot.length} rola\n` +
        `• ${channelsSnapshot.length} kanala\n` +
        `• ${emojisSnapshot.length} emoji\n\n` +
        `**🕐 Vreme:** <t:${Math.floor(snapshot.createdAt / 1000)}:F>\n` +
        `**💾 Ukupno snapshota:** ${data[guild.id].length}/10`
      );

      await loadingMsg.edit({ content: '', embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom kreiranja snapshota.');
      await loadingMsg.edit({ content: '', embeds: [embed] });
    }
  }
};
