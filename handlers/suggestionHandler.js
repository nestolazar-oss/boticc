import { errorEmbed } from '../utils/embedBuilder.js';
import DataManager from '../utils/dataManager.js';

const suggestionsConfig = new DataManager('suggestions.json');

export async function handleSuggestionButton(interaction) {
  const [action, messageId] = interaction.customId.split('_').slice(1);
  
  const config = suggestionsConfig.getData() || {};
  const guildConfig = config[interaction.guild.id];

  if (!guildConfig || !guildConfig.suggestions[messageId]) {
    const embed = errorEmbed('Greška', 'Ovaj predlog više ne postoji.');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const suggestion = guildConfig.suggestions[messageId];

  if (suggestion.status !== 'pending') {
    const embed = errorEmbed('Greška', 'Ovaj predlog je već obrađen.');
    return await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  const userId = interaction.user.id;

  if (action === 'upvote') {
    if (suggestion.upvotes.includes(userId)) {
      suggestion.upvotes = suggestion.upvotes.filter(id => id !== userId);
    } else {
      suggestion.upvotes.push(userId);
      suggestion.downvotes = suggestion.downvotes.filter(id => id !== userId);
    }
  } else if (action === 'downvote') {
    if (suggestion.downvotes.includes(userId)) {
      suggestion.downvotes = suggestion.downvotes.filter(id => id !== userId);
    } else {
      suggestion.downvotes.push(userId);
      suggestion.upvotes = suggestion.upvotes.filter(id => id !== userId);
    }
  }

  suggestionsConfig.saveData(config);

  const upvoteButton = interaction.message.components[0].components[0];
  const downvoteButton = interaction.message.components[0].components[1];

  upvoteButton.data.label = `${suggestion.upvotes.length}`;
  downvoteButton.data.label = `${suggestion.downvotes.length}`;

  await interaction.update({
    components: interaction.message.components
  });
}
