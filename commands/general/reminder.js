import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('reminder')
    .setDescription('Postavlja podsetnik')
    .addStringOption(option =>
      option.setName('vreme')
        .setDescription('Vreme (npr. 10m, 1h, 2d)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('poruka')
        .setDescription('Poruka podsećanja')
        .setRequired(true)
    ),

  async execute(interaction) {
    const timeStr = interaction.options.getString('vreme');
    const message = interaction.options.getString('poruka');

    const duration = parseTime(timeStr);
    
    if (!duration) {
      const embed = errorEmbed(
        'Greška',
        'Nevažeći format vremena. Koristi format kao: `10m`, `1h`, `2d`\n- m = minuti\n- h = sati\n- d = dani'
      );
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (duration > 30 * 24 * 60 * 60 * 1000) {
      const embed = errorEmbed('Greška', 'Podsetnik ne može biti duži od 30 dana.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const embed = successEmbed(
      '⏰ Podsetnik Postavljen',
      `Podsećanje za **${message}** postavljeno za <t:${Math.floor((Date.now() + duration) / 1000)}:R>`
    );
    await interaction.reply({ embeds: [embed] });

    setTimeout(async () => {
      try {
        const reminderEmbed = successEmbed(
          '⏰ Podsetnik',
          message
        );
        reminderEmbed.setFooter({ text: `Podsetnik od pre ${timeStr}` });
        
        await interaction.user.send({ embeds: [reminderEmbed] }).catch(async () => {
          await interaction.channel.send({
            content: `${interaction.user}, podsetnik: **${message}**`
          });
        });
      } catch (error) {
        console.error('Greška pri slanju podsećanja:', error);
      }
    }, duration);
  },

  async executePrefix(message, args) {
    if (args.length < 2) {
      const embed = errorEmbed(
        'Greška',
        'Upotreba: `.reminder <vreme> <poruka>`\nPrimer: `.reminder 10m Proveriti Discord`'
      );
      return await message.reply({ embeds: [embed] });
    }

    const timeStr = args[0];
    const reminderMessage = args.slice(1).join(' ');

    const duration = parseTime(timeStr);
    
    if (!duration) {
      const embed = errorEmbed(
        'Greška',
        'Nevažeći format vremena. Koristi format kao: `10m`, `1h`, `2d`\n- m = minuti\n- h = sati\n- d = dani'
      );
      return await message.reply({ embeds: [embed] });
    }

    if (duration > 30 * 24 * 60 * 60 * 1000) {
      const embed = errorEmbed('Greška', 'Podsetnik ne može biti duži od 30 dana.');
      return await message.reply({ embeds: [embed] });
    }

    const embed = successEmbed(
      '⏰ Podsetnik Postavljen',
      `Podsećanje za **${reminderMessage}** postavljeno za <t:${Math.floor((Date.now() + duration) / 1000)}:R>`
    );
    await message.reply({ embeds: [embed] });

    setTimeout(async () => {
      try {
        const reminderEmbed = successEmbed(
          '⏰ Podsetnik',
          reminderMessage
        );
        reminderEmbed.setFooter({ text: `Podsetnik od pre ${timeStr}` });
        
        await message.author.send({ embeds: [reminderEmbed] }).catch(async () => {
          await message.channel.send({
            content: `${message.author}, podsetnik: **${reminderMessage}**`
          });
        });
      } catch (error) {
        console.error('Greška pri slanju podsećanja:', error);
      }
    }, duration);
  }
};

function parseTime(str) {
  const match = str.match(/^(\d+)([smhd])$/);
  if (!match) return null;

  const value = parseInt(match[1]);
  const unit = match[2];

  const multipliers = {
    's': 1000,
    'm': 60 * 1000,
    'h': 60 * 60 * 1000,
    'd': 24 * 60 * 60 * 1000
  };

  return value * multipliers[unit];
}
