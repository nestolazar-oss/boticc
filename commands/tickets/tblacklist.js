import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { createEmbed, successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import DataManager from '../../utils/dataManager.js';

const ticketBlacklist = new DataManager('ticketblacklist.json');

export default {
  data: new SlashCommandBuilder()
    .setName('tblacklist')
    .setDescription('Upravljanje ticket blacklistom')
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Dodaje korisnika na blacklist')
        .addUserOption(option =>
          option.setName('korisnik')
            .setDescription('Korisnik kojeg želiš dodati na blacklist')
            .setRequired(true)
        )
        .addStringOption(option =>
          option.setName('razlog')
            .setDescription('Razlog blacklista (opciono)')
            .setRequired(false)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Uklanja korisnika sa blacklista')
        .addUserOption(option =>
          option.setName('korisnik')
            .setDescription('Korisnik kojeg želiš ukloniti sa blacklista')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('Prikazuje listu blacklistovanih korisnika')
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const data = ticketBlacklist.getData() || {};

    if (!data[interaction.guild.id]) {
      data[interaction.guild.id] = [];
    }

    const guildBlacklist = data[interaction.guild.id];

    if (subcommand === 'add') {
      const user = interaction.options.getUser('korisnik');
      const reason = interaction.options.getString('razlog') || 'Nije naveden razlog';

      if (guildBlacklist.some(entry => entry.userId === user.id)) {
        const embed = errorEmbed('Greška', `${user.username} je već na blacklistu.`);
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      guildBlacklist.push({
        userId: user.id,
        reason: reason,
        addedBy: interaction.user.id,
        addedAt: Date.now()
      });

      ticketBlacklist.saveData(data);

      const embed = successEmbed(
        'Korisnik Blacklistan',
        `${user} je dodat na ticket blacklist.\n**Razlog:** ${reason}`
      );

      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'remove') {
      const user = interaction.options.getUser('korisnik');

      const index = guildBlacklist.findIndex(entry => entry.userId === user.id);

      if (index === -1) {
        const embed = errorEmbed('Greška', `${user.username} nije na blacklistu.`);
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      guildBlacklist.splice(index, 1);
      ticketBlacklist.saveData(data);

      const embed = successEmbed(
        'Korisnik Uklonjen sa Blacklista',
        `${user} je uklonjen sa ticket blacklista.`
      );

      await interaction.reply({ embeds: [embed] });
    }

    if (subcommand === 'list') {
      if (guildBlacklist.length === 0) {
        const embed = errorEmbed('Blacklist Prazan', 'Nema blacklistovanih korisnika.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const embed = createEmbed('🚫 Ticket Blacklist', '', 'warning');

      const list = guildBlacklist.map((entry, i) => {
        return `**${i + 1}.** <@${entry.userId}>\n` +
               `Razlog: ${entry.reason}\n` +
               `Dodat od: <@${entry.addedBy}> | <t:${Math.floor(entry.addedAt / 1000)}:R>`;
      }).join('\n\n');

      embed.setDescription(list);

      await interaction.reply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    const embed = errorEmbed(
      'Greška',
      'Tblacklist komandu možeš koristiti samo sa slash komandama (`/tblacklist`).'
    );
    await message.reply({ embeds: [embed] });
  }
};
