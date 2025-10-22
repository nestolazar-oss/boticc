import { SlashCommandBuilder } from 'discord.js';
import { createEmbed, errorEmbed } from '../../utils/embedBuilder.js';

const deletedMessages = new Map();
const editedMessages = new Map();

export function trackDeletedMessage(message) {
  if (message.author.bot) return;
  
  deletedMessages.set(message.channel.id, {
    content: message.content,
    author: message.author,
    createdAt: message.createdTimestamp,
    deletedAt: Date.now(),
    attachments: message.attachments.map(a => a.url)
  });

  setTimeout(() => {
    deletedMessages.delete(message.channel.id);
  }, 5 * 60 * 1000);
}

export function trackEditedMessage(oldMessage, newMessage) {
  if (oldMessage.author.bot) return;
  if (oldMessage.content === newMessage.content) return;
  
  editedMessages.set(oldMessage.channel.id, {
    oldContent: oldMessage.content,
    newContent: newMessage.content,
    author: oldMessage.author,
    editedAt: Date.now()
  });

  setTimeout(() => {
    editedMessages.delete(oldMessage.channel.id);
  }, 5 * 60 * 1000);
}

export default {
  data: new SlashCommandBuilder()
    .setName('snipe')
    .setDescription('Prikazuje poslednju obrisanu ili izmenjenu poruku')
    .addStringOption(option =>
      option.setName('tip')
        .setDescription('Tip poruke')
        .setRequired(false)
        .addChoices(
          { name: 'Obrisana', value: 'delete' },
          { name: 'Izmenjena', value: 'edit' }
        )
    ),

  async execute(interaction) {
    const type = interaction.options.getString('tip') || 'delete';

    if (type === 'delete') {
      const deleted = deletedMessages.get(interaction.channel.id);

      if (!deleted) {
        const embed = errorEmbed(
          'Nema Obrisanih Poruka',
          'Nema nedavno obrisanih poruka u ovom kanalu.'
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('🗑️ Obrisana Poruka', '', 'warning');
      embed.setAuthor({
        name: deleted.author.username,
        iconURL: deleted.author.displayAvatarURL({ dynamic: true })
      });
      
      if (deleted.content) {
        embed.setDescription(deleted.content);
      }

      embed.addFields(
        { name: '📅 Poslata', value: `<t:${Math.floor(deleted.createdAt / 1000)}:R>`, inline: true },
        { name: '🗑️ Obrisana', value: `<t:${Math.floor(deleted.deletedAt / 1000)}:R>`, inline: true }
      );

      if (deleted.attachments.length > 0) {
        embed.addFields({
          name: '📎 Prilozi',
          value: deleted.attachments.join('\n'),
          inline: false
        });
      }

      await interaction.reply({ embeds: [embed] });
    }

    if (type === 'edit') {
      const edited = editedMessages.get(interaction.channel.id);

      if (!edited) {
        const embed = errorEmbed(
          'Nema Izmenjenih Poruka',
          'Nema nedavno izmenjenih poruka u ovom kanalu.'
        );
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('✏️ Izmenjena Poruka', '', 'info');
      embed.setAuthor({
        name: edited.author.username,
        iconURL: edited.author.displayAvatarURL({ dynamic: true })
      });
      
      embed.addFields(
        { name: '📝 Pre', value: edited.oldContent || '*Prazno*', inline: false },
        { name: '✏️ Posle', value: edited.newContent || '*Prazno*', inline: false },
        { name: '⏰ Izmenjeno', value: `<t:${Math.floor(edited.editedAt / 1000)}:R>`, inline: true }
      );

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const type = args[0]?.toLowerCase() === 'edit' ? 'edit' : 'delete';

    if (type === 'delete') {
      const deleted = deletedMessages.get(message.channel.id);

      if (!deleted) {
        const embed = errorEmbed(
          'Nema Obrisanih Poruka',
          'Nema nedavno obrisanih poruka u ovom kanalu.'
        );
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed('🗑️ Obrisana Poruka', '', 'warning');
      embed.setAuthor({
        name: deleted.author.username,
        iconURL: deleted.author.displayAvatarURL({ dynamic: true })
      });
      
      if (deleted.content) {
        embed.setDescription(deleted.content);
      }

      embed.addFields(
        { name: '📅 Poslata', value: `<t:${Math.floor(deleted.createdAt / 1000)}:R>`, inline: true },
        { name: '🗑️ Obrisana', value: `<t:${Math.floor(deleted.deletedAt / 1000)}:R>`, inline: true }
      );

      if (deleted.attachments.length > 0) {
        embed.addFields({
          name: '📎 Prilozi',
          value: deleted.attachments.join('\n'),
          inline: false
        });
      }

      await message.reply({ embeds: [embed] });
    }

    if (type === 'edit') {
      const edited = editedMessages.get(message.channel.id);

      if (!edited) {
        const embed = errorEmbed(
          'Nema Izmenjenih Poruka',
          'Nema nedavno izmenjenih poruka u ovom kanalu.'
        );
        return await message.reply({ embeds: [embed] });
      }

      const embed = createEmbed('✏️ Izmenjena Poruka', '', 'info');
      embed.setAuthor({
        name: edited.author.username,
        iconURL: edited.author.displayAvatarURL({ dynamic: true })
      });
      
      embed.addFields(
        { name: '📝 Pre', value: edited.oldContent || '*Prazno*', inline: false },
        { name: '✏️ Posle', value: edited.newContent || '*Prazno*', inline: false },
        { name: '⏰ Izmenjeno', value: `<t:${Math.floor(edited.editedAt / 1000)}:R>`, inline: true }
      );

      await message.reply({ embeds: [embed] });
    }
  }
};
