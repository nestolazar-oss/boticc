import { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const giveawayManager = new DataManager('giveaways.json');

export default {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Upravlja giveaway sistemom')
    .addSubcommand(subcommand =>
      subcommand
        .setName('start')
        .setDescription('Pokreće novi giveaway')
        .addStringOption(option =>
          option.setName('nagrada')
            .setDescription('Šta će pobednik dobiti')
            .setRequired(true)
        )
        .addIntegerOption(option =>
          option.setName('trajanje')
            .setDescription('Trajanje u minutima')
            .setRequired(true)
            .setMinValue(1)
        )
        .addIntegerOption(option =>
          option.setName('pobednika')
            .setDescription('Broj pobednika (default: 1)')
            .setRequired(false)
            .setMinValue(1)
        )
        .addChannelOption(option =>
          option.setName('kanal')
            .setDescription('Kanal za giveaway (opciono)')
            .setRequired(false)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('end')
        .setDescription('Završava aktivni giveaway')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('ID giveaway poruke')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('reroll')
        .setDescription('Bira novog pobednika')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('ID giveaway poruke')
            .setRequired(true)
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageEvents),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'start') {
      const prize = interaction.options.getString('nagrada');
      const duration = interaction.options.getInteger('trajanje');
      const winners = interaction.options.getInteger('pobednika') || 1;
      const channel = interaction.options.getChannel('kanal') || interaction.channel;

      const endTime = Date.now() + (duration * 60 * 1000);

      const embed = createEmbed('🎉 GIVEAWAY 🎉', '', 'fun');
      embed.addFields(
        { name: '🎁 Nagrada', value: prize, inline: true },
        { name: '👥 Pobednika', value: `${winners}`, inline: true },
        { name: '⏰ Završava se', value: `<t:${Math.floor(endTime / 1000)}:R>`, inline: false },
        { name: '📝 Kako učestvovati', value: 'Klikni na 🎉 dugme ispod!', inline: false }
      );
      embed.setFooter({ text: `Pokrenut od ${interaction.user.username}` });

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('giveaway_enter')
            .setLabel('Učestvuj')
            .setEmoji('🎉')
            .setStyle(ButtonStyle.Primary)
        );

      const giveawayMessage = await channel.send({ embeds: [embed], components: [row] });

      const giveaways = giveawayManager.getData() || {};
      giveaways[giveawayMessage.id] = {
        messageId: giveawayMessage.id,
        channelId: channel.id,
        guildId: interaction.guild.id,
        prize,
        winners,
        endTime,
        hostId: interaction.user.id,
        participants: [],
        ended: false
      };
      giveawayManager.saveData(giveaways);

      const successMsg = successEmbed(
        'Giveaway Pokrenut',
        `Giveaway je pokrenut u ${channel}!`
      );
      await interaction.reply({ embeds: [successMsg], ephemeral: true });

      setTimeout(() => endGiveaway(interaction.client, giveawayMessage.id), duration * 60 * 1000);
    }

    if (subcommand === 'end') {
      const messageId = interaction.options.getString('message_id');
      await endGiveaway(interaction.client, messageId, interaction);
    }

    if (subcommand === 'reroll') {
      const messageId = interaction.options.getString('message_id');
      const giveaways = giveawayManager.getData() || {};
      const giveaway = giveaways[messageId];

      if (!giveaway) {
        const embed = errorEmbed('Greška', 'Giveaway nije pronađen.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (!giveaway.ended) {
        const embed = errorEmbed('Greška', 'Giveaway još nije završen.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      if (giveaway.participants.length === 0) {
        const embed = errorEmbed('Greška', 'Niko nije učestvovao u giveaway-u.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const winner = giveaway.participants[Math.floor(Math.random() * giveaway.participants.length)];
      const channel = await interaction.client.channels.fetch(giveaway.channelId);
      
      await channel.send(`🎉 Novi pobednik: <@${winner}>! Čestitamo!`);
      
      const embed = successEmbed('Reroll Završen', 'Novi pobednik je izabran!');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageEvents)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    const embed = errorEmbed(
      'Greška',
      'Giveaway komandu možeš koristiti samo sa slash komandama (`/giveaway start`).'
    );
    await message.reply({ embeds: [embed] });
  }
};

async function endGiveaway(client, messageId, interaction = null) {
  const giveaways = giveawayManager.getData() || {};
  const giveaway = giveaways[messageId];

  if (!giveaway || giveaway.ended) return;

  giveaway.ended = true;
  giveawayManager.saveData(giveaways);

  try {
    const channel = await client.channels.fetch(giveaway.channelId);
    const giveawayMessage = await channel.messages.fetch(messageId);

    const embed = createEmbed('🎉 GIVEAWAY ZAVRŠEN 🎉', '', 'success');
    embed.addFields(
      { name: '🎁 Nagrada', value: giveaway.prize, inline: true },
      { name: '👥 Učesnika', value: `${giveaway.participants.length}`, inline: true }
    );

    if (giveaway.participants.length === 0) {
      embed.addFields({ name: '😢 Rezultat', value: 'Niko nije učestvovao u giveaway-u.' });
      await giveawayMessage.edit({ embeds: [embed], components: [] });
      return;
    }

    const winnersCount = Math.min(giveaway.winners, giveaway.participants.length);
    const winners = [];
    const participantsCopy = [...giveaway.participants];

    for (let i = 0; i < winnersCount; i++) {
      const randomIndex = Math.floor(Math.random() * participantsCopy.length);
      winners.push(participantsCopy[randomIndex]);
      participantsCopy.splice(randomIndex, 1);
    }

    const winnersMention = winners.map(id => `<@${id}>`).join(', ');
    embed.addFields({ name: '🏆 Pobednik/Pobednici', value: winnersMention });

    await giveawayMessage.edit({ embeds: [embed], components: [] });
    await channel.send(`🎉 Čestitamo ${winnersMention}! Osvojili ste: **${giveaway.prize}**!`);

    if (interaction) {
      const successMsg = successEmbed('Giveaway Završen', 'Giveaway je uspešno završen!');
      await interaction.reply({ embeds: [successMsg], ephemeral: true });
    }
  } catch (error) {
    console.error('Greška pri završavanju giveaway-a:', error);
  }
}
