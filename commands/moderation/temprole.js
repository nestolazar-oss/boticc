import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';

export default {
  data: new SlashCommandBuilder()
    .setName('temprole')
    .setDescription('Daje privremenu rolu korisniku')
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Korisnik kojem želiš dati privremenu rolu')
        .setRequired(true)
    )
    .addRoleOption(option =>
      option.setName('rola')
        .setDescription('Rola koju želiš privremeno dodati')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('trajanje')
        .setDescription('Trajanje role (npr. 1h, 2d, 1w)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('razlog')
        .setDescription('Razlog davanja role (opciono)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const user = interaction.options.getUser('korisnik');
    const role = interaction.options.getRole('rola');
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

    const member = interaction.guild.members.cache.get(user.id);
    if (!member) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen na serveru.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
    if (role.position >= botMember.roles.highest.position) {
      const embed = errorEmbed('Greška', 'Ne mogu upravljati ovom rolom jer je viša od moje najviše role.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (role.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
      const embed = errorEmbed('Greška', 'Ne možeš upravljati rolom koja je viša ili jednaka tvojoj najvišoj roli.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (member.roles.cache.has(role.id)) {
      const embed = errorEmbed('Greška', `${user} već ima rolu ${role}.`);
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    try {
      await member.roles.add(role, `[TempRole] ${reason} - Trajanje: ${durationStr}`);

      const embed = successEmbed(
        'Privremena Rola Dodata',
        `${role} je dodata korisniku ${user} na ${durationStr}.\n**Razlog:** ${reason}`
      );
      await interaction.reply({ embeds: [embed] });

      setTimeout(async () => {
        try {
          const currentMember = await interaction.guild.members.fetch(user.id);
          if (currentMember && currentMember.roles.cache.has(role.id)) {
            await currentMember.roles.remove(role, `Privremena rola istekla nakon ${durationStr}`);
          }
        } catch (error) {
          console.error('Greška pri automatskom uklanjanju role:', error);
        }
      }, duration);
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom dodavanja role.');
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
      'Temprole komandu možeš koristiti samo sa slash komandama (`/temprole`).'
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
