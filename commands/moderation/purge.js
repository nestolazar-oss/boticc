const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed, successEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { isWhitelisted } = require('../../utils/whitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Obriši određeni broj poruka')
    .addIntegerOption(option =>
      option.setName('broj')
        .setDescription('Broj poruka za brisanje (1-100)')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    )
    .addUserOption(option =>
      option.setName('korisnik')
        .setDescription('Obriši poruke samo od određenog korisnika')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    if (!isWhitelisted(interaction.member)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', interaction.user)],
        ephemeral: true 
      });
    }

    const amount = interaction.options.getInteger('broj');
    const targetUser = interaction.options.getUser('korisnik');

    await interaction.deferReply({ ephemeral: true });

    try {
      let messages = await interaction.channel.messages.fetch({ limit: amount });

      if (targetUser) {
        messages = messages.filter(msg => msg.author.id === targetUser.id);
      }

      const deletedMessages = await interaction.channel.bulkDelete(messages, true);

      const embed = successEmbed(
        `Uspešno obrisano **${deletedMessages.size}** ${targetUser ? `poruka od ${targetUser}` : 'poruka'}.`,
        interaction.user
      );

      await interaction.editReply({ embeds: [embed] });

      setTimeout(async () => {
        try {
          await interaction.deleteReply();
        } catch (error) {}
      }, 5000);

    } catch (error) {
      console.error('Greška pri brisanju poruka:', error);
      await interaction.editReply({ 
        embeds: [errorEmbed('Došlo je do greške pri brisanju poruka. Poruke starije od 14 dana ne mogu biti obrisane.', interaction.user)]
      });
    }
  },

  async executePrefix(message, args) {
    if (!isWhitelisted(message.member)) {
      return message.reply({ embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', message.author)] });
    }

    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      return message.reply({ embeds: [errorEmbed('Molim te navedi broj između 1 i 100!', message.author)] });
    }

    const targetUser = message.mentions.users.first();

    try {
      let messages = await message.channel.messages.fetch({ limit: amount + 1 });
      messages = messages.filter(msg => msg.id !== message.id);

      if (targetUser) {
        messages = messages.filter(msg => msg.author.id === targetUser.id);
      }

      const deletedMessages = await message.channel.bulkDelete(messages, true);

      const reply = await message.channel.send({ 
        embeds: [successEmbed(
          `Uspešno obrisano **${deletedMessages.size}** ${targetUser ? `poruka od ${targetUser}` : 'poruka'}.`,
          message.author
        )]
      });

      setTimeout(async () => {
        try {
          await reply.delete();
          await message.delete();
        } catch (error) {}
      }, 5000);

    } catch (error) {
      console.error('Greška pri brisanju poruka:', error);
      await message.reply({ embeds: [errorEmbed('Došlo je do greške pri brisanju poruka.', message.author)] });
    }
  }
};
