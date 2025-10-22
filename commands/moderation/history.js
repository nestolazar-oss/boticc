import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';

export default {
  data: new SlashCommandBuilder()
    .setName('history')
    .setDescription('Prikazuje moderatorsku istoriju korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čiju istoriju želiš videti')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const user = interaction.options.getUser('korisnik');

    await interaction.deferReply();

    try {
      const bans = await interaction.guild.bans.fetch();
      const isBanned = bans.has(user.id);

      const auditLogs = await interaction.guild.fetchAuditLogs({
        limit: 100
      });

      const userActions = auditLogs.entries.filter(entry => 
        entry.targetId === user.id &&
        [
          20, // MEMBER_KICK
          22, // MEMBER_BAN_ADD
          23, // MEMBER_BAN_REMOVE
          24, // MEMBER_UPDATE
          25, // MEMBER_ROLE_UPDATE
          27  // MEMBER_MOVE
        ].includes(entry.actionType)
      );

      const embed = createEmbed(`📋 Moderatorska Istorija - ${user.username}`, '', 'info');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));

      if (isBanned) {
        const banEntry = bans.get(user.id);
        embed.addFields({
          name: '🔨 Status',
          value: `**TRENUTNO BANOVAN**\nRazlog: ${banEntry.reason || 'Nije naveden'}`,
          inline: false
        });
      }

      if (userActions.size === 0) {
        embed.setDescription('Nema moderatorskih akcija za ovog korisnika.');
        return await interaction.editReply({ embeds: [embed] });
      }

      const actionsList = userActions
        .sort((a, b) => b.createdTimestamp - a.createdTimestamp)
        .first(10)
        .map(entry => {
          const actionNames = {
            20: '👢 Kick',
            22: '🔨 Ban',
            23: '✅ Unban',
            24: '✏️ Update',
            25: '🎨 Role Update',
            27: '🔊 Voice Move'
          };

          const actionName = actionNames[entry.actionType] || 'Akcija';
          const executor = entry.executor;
          const reason = entry.reason || 'Nije naveden razlog';
          const time = Math.floor(entry.createdTimestamp / 1000);

          return `${actionName} - <t:${time}:R>\nModerator: ${executor}\nRazlog: ${reason}`;
        })
        .join('\n\n');

      embed.setDescription(actionsList);
      embed.setFooter({ text: `Prikazano poslednjih ${Math.min(userActions.size, 10)} akcija` });

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom preuzimanja istorije.');
      await interaction.editReply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.history <@korisnik>`');
      return await message.reply({ embeds: [embed] });
    }

    const mention = args[0].match(/^<@!?(\d+)>$/);
    if (!mention) {
      const embed = errorEmbed('Greška', 'Molim te označi korisnika.');
      return await message.reply({ embeds: [embed] });
    }

    const userId = mention[1];
    const user = await message.client.users.fetch(userId).catch(() => null);

    if (!user) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
      return await message.reply({ embeds: [embed] });
    }

    const loadingMsg = await message.reply('📋 Preuzimam istoriju...');

    try {
      const bans = await message.guild.bans.fetch();
      const isBanned = bans.has(user.id);

      const auditLogs = await message.guild.fetchAuditLogs({
        limit: 100
      });

      const userActions = auditLogs.entries.filter(entry => 
        entry.targetId === user.id &&
        [20, 22, 23, 24, 25, 27].includes(entry.actionType)
      );

      const embed = createEmbed(`📋 Moderatorska Istorija - ${user.username}`, '', 'info');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));

      if (isBanned) {
        const banEntry = bans.get(user.id);
        embed.addFields({
          name: '🔨 Status',
          value: `**TRENUTNO BANOVAN**\nRazlog: ${banEntry.reason || 'Nije naveden'}`,
          inline: false
        });
      }

      if (userActions.size === 0) {
        embed.setDescription('Nema moderatorskih akcija za ovog korisnika.');
        return await loadingMsg.edit({ content: '', embeds: [embed] });
      }

      const actionsList = userActions
        .sort((a, b) => b.createdTimestamp - a.createdTimestamp)
        .first(10)
        .map(entry => {
          const actionNames = {
            20: '👢 Kick',
            22: '🔨 Ban',
            23: '✅ Unban',
            24: '✏️ Update',
            25: '🎨 Role Update',
            27: '🔊 Voice Move'
          };

          const actionName = actionNames[entry.actionType] || 'Akcija';
          const executor = entry.executor;
          const reason = entry.reason || 'Nije naveden razlog';
          const time = Math.floor(entry.createdTimestamp / 1000);

          return `${actionName} - <t:${time}:R>\nModerator: ${executor}\nRazlog: ${reason}`;
        })
        .join('\n\n');

      embed.setDescription(actionsList);
      embed.setFooter({ text: `Prikazano poslednjih ${Math.min(userActions.size, 10)} akcija` });

      await loadingMsg.edit({ content: '', embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom preuzimanja istorije.');
      await loadingMsg.edit({ content: '', embeds: [embed] });
    }
  }
};
