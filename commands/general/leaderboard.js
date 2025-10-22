import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const messageStats = new DataManager('messagestats.json');

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Prikazuje leaderboard servera')
    .addStringOption(option =>
      option.setName('tip')
        .setDescription('Tip leaderboard-a')
        .setRequired(false)
        .addChoices(
          { name: 'Poruke', value: 'messages' },
          { name: 'Voice Vreme', value: 'voice' },
          { name: 'Pozivnice', value: 'invites' }
        )
    ),

  async execute(interaction) {
    const type = interaction.options.getString('tip') || 'messages';

    if (type === 'messages') {
      const stats = messageStats.getData() || {};
      const guildStats = stats[interaction.guild.id] || {};
      
      const sorted = Object.entries(guildStats)
        .sort(([, a], [, b]) => (b.count || 0) - (a.count || 0))
        .slice(0, 10);

      if (sorted.length === 0) {
        const embed = errorEmbed('Greška', 'Nema podataka za leaderboard.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('📊 Leaderboard - Poruke', '', 'info');
      
      let description = '';
      for (let i = 0; i < sorted.length; i++) {
        const [userId, data] = sorted[i];
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
        description += `${medal} <@${userId}> - **${data.count}** poruka\n`;
      }

      embed.setDescription(description);
      await interaction.reply({ embeds: [embed] });
    }

    if (type === 'invites') {
      try {
        const invites = await interaction.guild.invites.fetch();
        
        const inviteMap = new Map();
        invites.forEach(invite => {
          if (invite.inviter) {
            const current = inviteMap.get(invite.inviter.id) || 0;
            inviteMap.set(invite.inviter.id, current + invite.uses);
          }
        });

        const sorted = Array.from(inviteMap.entries())
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10);

        if (sorted.length === 0) {
          const embed = errorEmbed('Greška', 'Nema podataka za leaderboard.');
          return await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        const embed = createEmbed('📊 Leaderboard - Pozivnice', '', 'info');
        
        let description = '';
        for (let i = 0; i < sorted.length; i++) {
          const [userId, uses] = sorted[i];
          const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
          description += `${medal} <@${userId}> - **${uses}** pozivnica\n`;
        }

        embed.setDescription(description);
        await interaction.reply({ embeds: [embed] });
      } catch (error) {
        const embed = errorEmbed('Greška', 'Nemam dozvolu da vidim pozivnice.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }
    }

    if (type === 'voice') {
      const embed = errorEmbed(
        'Uskoro',
        'Voice leaderboard će biti dostupan uskoro!'
      );
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    const type = args[0]?.toLowerCase() || 'messages';

    if (!['messages', 'voice', 'invites'].includes(type)) {
      const embed = errorEmbed(
        'Greška',
        'Upotreba: `.leaderboard [messages|voice|invites]`'
      );
      return await message.reply({ embeds: [embed] });
    }

    if (type === 'messages') {
      const stats = messageStats.getData() || {};
      const guildStats = stats[message.guild.id] || {};
      
      const sorted = Object.entries(guildStats)
        .sort(([, a], [, b]) => (b.count || 0) - (a.count || 0))
        .slice(0, 10);

      if (sorted.length === 0) {
        const embed = errorEmbed('Greška', 'Nema podataka za leaderboard.');
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed('📊 Leaderboard - Poruke', '', 'info');
      
      let description = '';
      for (let i = 0; i < sorted.length; i++) {
        const [userId, data] = sorted[i];
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
        description += `${medal} <@${userId}> - **${data.count}** poruka\n`;
      }

      embed.setDescription(description);
      await message.reply({ embeds: [embed] });
    }

    if (type === 'invites') {
      try {
        const invites = await message.guild.invites.fetch();
        
        const inviteMap = new Map();
        invites.forEach(invite => {
          if (invite.inviter) {
            const current = inviteMap.get(invite.inviter.id) || 0;
            inviteMap.set(invite.inviter.id, current + invite.uses);
          }
        });

        const sorted = Array.from(inviteMap.entries())
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10);

        if (sorted.length === 0) {
          const embed = errorEmbed('Greška', 'Nema podataka za leaderboard.');
          return await message.reply({ embeds: [embed] });
        }

        const embed = createEmbed('📊 Leaderboard - Pozivnice', '', 'info');
        
        let description = '';
        for (let i = 0; i < sorted.length; i++) {
          const [userId, uses] = sorted[i];
          const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
          description += `${medal} <@${userId}> - **${uses}** pozivnica\n`;
        }

        embed.setDescription(description);
        await message.reply({ embeds: [embed] });
      } catch (error) {
        const embed = errorEmbed('Greška', 'Nemam dozvolu da vidim pozivnice.');
        return await message.reply({ embeds: [embed] });
      }
    }

    if (type === 'voice') {
      const embed = errorEmbed(
        'Uskoro',
        'Voice leaderboard će biti dostupan uskoro!'
      );
      await message.reply({ embeds: [embed] });
    }
  }
};
