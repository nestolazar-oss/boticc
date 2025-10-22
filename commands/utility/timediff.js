import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

export default {
  data: new SlashCommandBuilder()
    .setName('timediff')
    .setDescription('Izračunava razliku između dva vremenska trenutka')
    .addStringOption(option =>
      option.setName('vreme1')
        .setDescription('Prvi vremenski trenutak (format: DD/MM/YYYY HH:MM)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('vreme2')
        .setDescription('Drugi vremenski trenutak (opciono, default je sada)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const time1Str = interaction.options.getString('vreme1');
    const time2Str = interaction.options.getString('vreme2');

    const time1 = parseTime(time1Str);
    
    if (!time1) {
      const embed = errorEmbed(
        'Greška',
        'Nevažeći format vremena. Koristi format: `DD/MM/YYYY HH:MM`\nPrimer: `25/12/2024 15:30`'
      );
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    let time2 = new Date();
    if (time2Str) {
      time2 = parseTime(time2Str);
      if (!time2) {
        const embed = errorEmbed(
          'Greška',
          'Nevažeći format drugog vremena. Koristi format: `DD/MM/YYYY HH:MM`'
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }
    }

    const diff = calculateTimeDifference(time1, time2);

    const embed = createEmbed('⏱️ Vremenska Razlika', '', 'info');
    
    embed.addFields(
      { name: '📅 Prvo vreme', value: `<t:${Math.floor(time1.getTime() / 1000)}:F>`, inline: false },
      { name: '📅 Drugo vreme', value: `<t:${Math.floor(time2.getTime() / 1000)}:F>`, inline: false },
      { name: '⏳ Razlika', value: formatDifference(diff), inline: false }
    );

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message, args) {
    if (args.length === 0) {
      const embed = errorEmbed(
        'Greška',
        'Upotreba: `.timediff <DD/MM/YYYY HH:MM> [DD/MM/YYYY HH:MM]`\nPrimer: `.timediff 25/12/2024 15:30`'
      );
      return await message.reply({ embeds: [embed] });
    }

    let time1Str = '';
    let time2Str = '';

    if (args.length >= 2) {
      time1Str = args[0] + ' ' + args[1];
    }

    if (args.length >= 4) {
      time2Str = args[2] + ' ' + args[3];
    }

    const time1 = parseTime(time1Str);
    
    if (!time1) {
      const embed = errorEmbed(
        'Greška',
        'Nevažeći format vremena. Koristi format: `DD/MM/YYYY HH:MM`\nPrimer: `25/12/2024 15:30`'
      );
      return await message.reply({ embeds: [embed] });
    }

    let time2 = new Date();
    if (time2Str) {
      time2 = parseTime(time2Str);
      if (!time2) {
        const embed = errorEmbed(
          'Greška',
          'Nevažeći format drugog vremena. Koristi format: `DD/MM/YYYY HH:MM`'
        );
        return await message.reply({ embeds: [embed] });
      }
    }

    const diff = calculateTimeDifference(time1, time2);

    const embed = createEmbed('⏱️ Vremenska Razlika', '', 'info');
    
    embed.addFields(
      { name: '📅 Prvo vreme', value: `<t:${Math.floor(time1.getTime() / 1000)}:F>`, inline: false },
      { name: '📅 Drugo vreme', value: `<t:${Math.floor(time2.getTime() / 1000)}:F>`, inline: false },
      { name: '⏳ Razlika', value: formatDifference(diff), inline: false }
    );

    await message.reply({ embeds: [embed] });
  }
};

function parseTime(timeStr) {
  const match = timeStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/);
  
  if (!match) {
    return null;
  }

  const [, day, month, year, hour, minute] = match;
  const date = new Date(year, month - 1, day, hour, minute);

  if (isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function calculateTimeDifference(date1, date2) {
  const diff = Math.abs(date2 - date1);
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  return {
    total: diff,
    years,
    months: months % 12,
    weeks: weeks % 4,
    days: days % 7,
    hours: hours % 24,
    minutes: minutes % 60,
    seconds: seconds % 60
  };
}

function formatDifference(diff) {
  const parts = [];

  if (diff.years > 0) parts.push(`${diff.years} godina`);
  if (diff.months > 0) parts.push(`${diff.months} meseci`);
  if (diff.weeks > 0) parts.push(`${diff.weeks} nedelja`);
  if (diff.days > 0) parts.push(`${diff.days} dana`);
  if (diff.hours > 0) parts.push(`${diff.hours} sati`);
  if (diff.minutes > 0) parts.push(`${diff.minutes} minuta`);
  if (diff.seconds > 0) parts.push(`${diff.seconds} sekundi`);

  if (parts.length === 0) {
    return 'Manje od sekunde';
  }

  return parts.join(', ');
}
