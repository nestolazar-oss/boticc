import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('steal')
    .setDescription('Krade emoji sa drugog servera i dodaje ga na ovaj server')
    .addStringOption(option =>
      option.setName('emoji')
        .setDescription('Emoji koji želiš ukrasti')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('naziv')
        .setDescription('Naziv za emoji (opciono)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuildExpressions),

  async execute(interaction) {
    const emojiInput = interaction.options.getString('emoji');
    const customName = interaction.options.getString('naziv');

    const emojiMatch = emojiInput.match(/<a?:(\w+):(\d+)>/);
    
    if (!emojiMatch) {
      const embed = errorEmbed(
        'Greška',
        'Molim te navedi validan custom emoji. Standardni emoji ne mogu biti "ukradeni".'
      );
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const emojiName = customName || emojiMatch[1];
    const emojiId = emojiMatch[2];
    const isAnimated = emojiInput.startsWith('<a:');
    const emojiUrl = `https://cdn.discordapp.com/emojis/${emojiId}.${isAnimated ? 'gif' : 'png'}`;

    try {
      const newEmoji = await interaction.guild.emojis.create({
        attachment: emojiUrl,
        name: emojiName
      });

      const embed = successEmbed(
        'Emoji ukraden',
        `Emoji ${newEmoji} je uspešno dodat na server kao \`:${emojiName}:\``
      );
      await interaction.reply({ embeds: [embed] });
    } catch (error) {
      let errorMessage = 'Došlo je do greške prilikom krađe emoji-ja.';
      
      if (error.code === 30008) {
        errorMessage = 'Server je dostigao maksimalan broj emoji-ja.';
      } else if (error.code === 50035) {
        errorMessage = 'Naziv emoji-ja nije validan. Koristi samo slova, brojeve i donje crte.';
      } else if (error.code === 50013) {
        errorMessage = 'Nemam dozvolu da kreiram emoji-je na ovom serveru.';
      }

      const embed = errorEmbed('Greška', errorMessage);
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length === 0) {
      const embed = errorEmbed('Greška', 'Upotreba: `.steal <emoji> [naziv]`');
      return await message.reply({ embeds: [embed] });
    }

    const emojiInput = args[0];
    const customName = args[1];

    const emojiMatch = emojiInput.match(/<a?:(\w+):(\d+)>/);
    
    if (!emojiMatch) {
      const embed = errorEmbed(
        'Greška',
        'Molim te navedi validan custom emoji. Standardni emoji ne mogu biti "ukradeni".'
      );
      return await message.reply({ embeds: [embed] });
    }

    const emojiName = customName || emojiMatch[1];
    const emojiId = emojiMatch[2];
    const isAnimated = emojiInput.startsWith('<a:');
    const emojiUrl = `https://cdn.discordapp.com/emojis/${emojiId}.${isAnimated ? 'gif' : 'png'}`;

    try {
      const newEmoji = await message.guild.emojis.create({
        attachment: emojiUrl,
        name: emojiName
      });

      const embed = successEmbed(
        'Emoji ukraden',
        `Emoji ${newEmoji} je uspešno dodat na server kao \`:${emojiName}:\``
      );
      await message.reply({ embeds: [embed] });
    } catch (error) {
      let errorMessage = 'Došlo je do greške prilikom krađe emoji-ja.';
      
      if (error.code === 30008) {
        errorMessage = 'Server je dostigao maksimalan broj emoji-ja.';
      } else if (error.code === 50035) {
        errorMessage = 'Naziv emoji-ja nije validan. Koristi samo slova, brojeve i donje crte.';
      } else if (error.code === 50013) {
        errorMessage = 'Nemam dozvolu da kreiram emoji-je na ovom serveru.';
      }

      const embed = errorEmbed('Greška', errorMessage);
      await message.reply({ embeds: [embed] });
    }
  }
};
