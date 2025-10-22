import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('invites')
    .setDescription('Prikazuje broj pozivnica korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik čije pozivnice želiš videti (opciono)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('korisnik') || interaction.user;

    try {
      const invites = await interaction.guild.invites.fetch();
      const userInvites = invites.filter(invite => invite.inviter?.id === user.id);
      
      const totalUses = userInvites.reduce((acc, invite) => acc + invite.uses, 0);
      const activeInvites = userInvites.size;

      const embed = createEmbed('📨 Pozivnice', '', 'info');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
      embed.addFields(
        { name: '👤 Korisnik', value: `${user}`, inline: true },
        { name: '📊 Ukupno pozvanih', value: `${totalUses}`, inline: true },
        { name: '🔗 Aktivnih linkova', value: `${activeInvites}`, inline: true }
      );

      if (activeInvites > 0) {
        const inviteList = userInvites
          .map(inv => `\`${inv.code}\` - ${inv.uses} koristio`)
          .join('\n');
        
        if (inviteList.length < 1024) {
          embed.addFields({ name: '🔗 Linkovi', value: inviteList, inline: false });
        }
      }

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed(
        'Greška',
        'Nemam dozvolu da vidim pozivnice ovog servera.'
      );
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    let user = message.author;

    if (args.length > 0) {
      const mention = args[0].match(/^<@!?(\d+)>$/);
      if (mention) {
        const userId = mention[1];
        user = await message.client.users.fetch(userId).catch(() => null);
        if (!user) {
          const embed = errorEmbed('Greška', 'Korisnik nije pronađen.');
          return await message.reply({ embeds: [embed] });
        }
      }
    }

    try {
      const invites = await message.guild.invites.fetch();
      const userInvites = invites.filter(invite => invite.inviter?.id === user.id);
      
      const totalUses = userInvites.reduce((acc, invite) => acc + invite.uses, 0);
      const activeInvites = userInvites.size;

      const embed = createEmbed('📨 Pozivnice', '', 'info');
      embed.setThumbnail(user.displayAvatarURL({ dynamic: true }));
      embed.addFields(
        { name: '👤 Korisnik', value: `${user}`, inline: true },
        { name: '📊 Ukupno pozvanih', value: `${totalUses}`, inline: true },
        { name: '🔗 Aktivnih linkova', value: `${activeInvites}`, inline: true }
      );

      if (activeInvites > 0) {
        const inviteList = userInvites
          .map(inv => `\`${inv.code}\` - ${inv.uses} koristio`)
          .join('\n');
        
        if (inviteList.length < 1024) {
          embed.addFields({ name: '🔗 Linkovi', value: inviteList, inline: false });
        }
      }

      await message.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed(
        'Greška',
        'Nemam dozvolu da vidim pozivnice ovog servera.'
      );
      await message.reply({ embeds: [embed] });
    }
  }
};
