import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';

export default {
  data: new SlashCommandBuilder()
    .setName('tempban')
    .setDescription('Privremeno banuje korisnika')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojeg želiš privremeno banovati')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('trajanje')
        .setDescription('Trajanje bana (npr. 1h, 2d, 1w)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog bana')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const user = interaction.options.getUser('korisnik');
    const durationStr = interaction.options.getString('trajanje');
    const reason = interaction.options.getString('razlog') || 'Nije naveden razlog';

    const duration = parseDuration(durationStr);
    if (!duration) {
      const embed = errorEmbed(
        'Greška',
        'Nevažeći format trajanja. Koristi format kao: `1h`, `2d`, `1w`\n- h = sati\n- d = dani\n- w = nedelje'
      );
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (user.id === interaction.user.id) {
      const embed = errorEmbed('Greška', 'Ne možeš banovati sam sebe!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (user.id === interaction.client.user.id) {
      const embed = errorEmbed('Greška', 'Ne možeš me banovati!');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const member = interaction.guild.members.cache.get(user.id);
    if (member) {
      if (!member.bannable) {
        const embed = errorEmbed('Greška', 'Ne mogu banovati ovog korisnika.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (member.roles.highest.position >= interaction.member.roles.highest.position) {
        const embed = errorEmbed('Greška', 'Ne možeš banovati korisnika sa višom ili jednakom rolom.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }
    }

    try {
      const userEmbed = errorEmbed(
        `🔨 Privremeno Banovan sa ${interaction.guild.name}`,
        `**Razlog:** ${reason}\n**Trajanje:** ${durationStr}\n**Moderator:** ${interaction.user}\n\nBiće automatski odbanovan nakon ${durationStr}.`
      );

      try {
        await user.send({ embeds: [userEmbed] });
      } catch (error) {
        // Korisnik ne prima DM
      }

      await interaction.guild.members.ban(user, { reason: `[TempBan] ${reason}` });

      setTimeout(async () => {
        try {
          await interaction.guild.members.unban(user, `Tempban istekao nakon ${durationStr}`);
          
          const unbanEmbed = successEmbed(
            `✅ Odbanovan sa ${interaction.guild.name}`,
            `Tvoj privremeni ban je istekao. Možeš se ponovo pridružiti serveru.`
          );

          try {
            await user.send({ embeds: [unbanEmbed] });
          } catch (error) {
            // Korisnik ne prima DM
          }
        } catch (error) {
          console.error('Greška pri automatskom unbanu:', error);
        }
      }, duration);

      const embed = successEmbed(
        'Korisnik Privremeno Banovan',
        `${user.tag} je banovan na ${durationStr}.\n**Razlog:** ${reason}`
      );

      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom banovanja korisnika.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const embed = errorEmbed(
      'Greška',
      'Tempban komandu možeš koristiti samo sa slash komandama (`/tempban`).'
    );
    await message.reply({ embeds: [embed] });
  }
};

function parseDuration(str) {
  const match = str.match(/^(\d+)([hdw])$/);
  if (!match) return null;

  const value = parseInt(match[1]);
  const unit = match[2];

  const multipliers = {
    'h': 60 * 60 * 1000,
    'd': 24 * 60 * 60 * 1000,
    'w': 7 * 24 * 60 * 60 * 1000
  };

  return value * multipliers[unit];
}
