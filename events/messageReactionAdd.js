import DataManager from '../utils/dataManager.js';

const starboardConfig = new DataManager('starboard.json');
const autoreactConfig = new DataManager('autoreact.json');

export default {
  name: 'messageReactionAdd',
  async execute(reaction, user) {
    if (reaction.partial) {
      try {
        await reaction.fetch();
      } catch (error) {
        return;
      }
    }

    if (user.bot) return;

    const { message, emoji } = reaction;
    const guild = message.guild;

    if (!guild) return;

    const starboardData = starboardConfig.getData() || {};
    const guildStarboard = starboardData[guild.id];

    if (guildStarboard && guildStarboard.emoji === emoji.name) {
      const threshold = guildStarboard.threshold || 3;
      const starboardChannel = guild.channels.cache.get(guildStarboard.channelId);

      if (starboardChannel && reaction.count >= threshold) {
        const starredMessages = guildStarboard.messages || {};

        if (!starredMessages[message.id]) {
          const { createEmbed } = await import('../utils/embedBuilder.js');
          
          const embed = createEmbed('⭐ Starboard', message.content || '*Nema sadržaja*', 'fun');
          embed.setAuthor({
            name: message.author.username,
            iconURL: message.author.displayAvatarURL({ dynamic: true })
          });
          embed.addFields(
            { name: 'Kanal', value: `${message.channel}`, inline: true },
            { name: 'Vreme', value: `<t:${Math.floor(message.createdTimestamp / 1000)}:R>`, inline: true },
            { name: '⭐', value: `${reaction.count}`, inline: true }
          );

          if (message.attachments.size > 0) {
            embed.setImage(message.attachments.first().url);
          }

          embed.addFields({
            name: 'Link',
            value: `[Idi na poruku](${message.url})`,
            inline: false
          });

          const starMessage = await starboardChannel.send({ embeds: [embed] });

          starredMessages[message.id] = {
            starboardMessageId: starMessage.id,
            stars: reaction.count
          };

          guildStarboard.messages = starredMessages;
          starboardConfig.saveData(starboardData);
        }
      }
    }
  }
};
