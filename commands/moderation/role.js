import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';

export default {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Dodaje ili uklanja rolu korisniku')
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Dodaje rolu korisniku')
        .addUserOption(option =>
          option.setName('korisnik')
            .setDescription('Korisnik kojem želiš dodati rolu')
            .setRequired(true)
        )
        .addRoleOption(option =>
          option.setName('rola')
            .setDescription('Rola koju želiš dodati')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Uklanja rolu od korisnika')
        .addUserOption(option =>
          option.setName('korisnik')
            .setDescription('Korisnik od kojeg želiš ukloniti rolu')
            .setRequired(true)
        )
        .addRoleOption(option =>
          option.setName('rola')
            .setDescription('Rola koju želiš ukloniti')
            .setRequired(true)
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const subcommand = interaction.options.getSubcommand();
    const user = interaction.options.getUser('korisnik');
    const role = interaction.options.getRole('rola');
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

    try {
      if (subcommand === 'add') {
        if (member.roles.cache.has(role.id)) {
          const embed = errorEmbed('Greška', `${user} već ima rolu ${role}.`);
          return await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        await member.roles.add(role);
        const embed = successEmbed(
          'Rola Dodata',
          `${role} je dodata korisniku ${user}.`
        );
        await interaction.reply({ embeds: [embed] });
      }

      if (subcommand === 'remove') {
        if (!member.roles.cache.has(role.id)) {
          const embed = errorEmbed('Greška', `${user} nema rolu ${role}.`);
          return await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        await member.roles.remove(role);
        const embed = successEmbed(
          'Rola Uklonjena',
          `${role} je uklonjena od korisnika ${user}.`
        );
        await interaction.reply({ embeds: [embed] });
      }
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom upravljanja rolom.');
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    if (args.length < 3) {
      const embed = errorEmbed('Greška', 'Upotreba: `.role <add|remove> <@korisnik> <@rola>`');
      return await message.reply({ embeds: [embed] });
    }

    const action = args[0].toLowerCase();
    if (!['add', 'remove'].includes(action)) {
      const embed = errorEmbed('Greška', 'Akcija mora biti `add` ili `remove`.');
      return await message.reply({ embeds: [embed] });
    }

    const userMatch = args[1].match(/^<@!?(\d+)>$/);
    if (!userMatch) {
      const embed = errorEmbed('Greška', 'Molim te označi korisnika.');
      return await message.reply({ embeds: [embed] });
    }

    const roleMatch = args[2].match(/^<@&(\d+)>$/);
    if (!roleMatch) {
      const embed = errorEmbed('Greška', 'Molim te označi rolu.');
      return await message.reply({ embeds: [embed] });
    }

    const userId = userMatch[1];
    const roleId = roleMatch[1];

    const member = message.guild.members.cache.get(userId);
    const role = message.guild.roles.cache.get(roleId);

    if (!member) {
      const embed = errorEmbed('Greška', 'Korisnik nije pronađen na serveru.');
      return await message.reply({ embeds: [embed] });
    }

    if (!role) {
      const embed = errorEmbed('Greška', 'Rola nije pronađena.');
      return await message.reply({ embeds: [embed] });
    }

    const botMember = message.guild.members.cache.get(message.client.user.id);
    if (role.position >= botMember.roles.highest.position) {
      const embed = errorEmbed('Greška', 'Ne mogu upravljati ovom rolom jer je viša od moje najviše role.');
      return await message.reply({ embeds: [embed] });
    }

    if (role.position >= message.member.roles.highest.position && message.guild.ownerId !== message.author.id) {
      const embed = errorEmbed('Greška', 'Ne možeš upravljati rolom koja je viša ili jednaka tvojoj najvišoj roli.');
      return await message.reply({ embeds: [embed] });
    }

    try {
      if (action === 'add') {
        if (member.roles.cache.has(role.id)) {
          const embed = errorEmbed('Greška', `${member.user} već ima rolu ${role}.`);
          return await message.reply({ embeds: [embed] });
        }

        await member.roles.add(role);
        const embed = successEmbed(
          'Rola Dodata',
          `${role} je dodata korisniku ${member.user}.`
        );
        await message.reply({ embeds: [embed] });
      }

      if (action === 'remove') {
        if (!member.roles.cache.has(role.id)) {
          const embed = errorEmbed('Greška', `${member.user} nema rolu ${role}.`);
          return await message.reply({ embeds: [embed] });
        }

        await member.roles.remove(role);
        const embed = successEmbed(
          'Rola Uklonjena',
          `${role} je uklonjena od korisnika ${member.user}.`
        );
        await message.reply({ embeds: [embed] });
      }
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom upravljanja rolom.');
      await message.reply({ embeds: [embed] });
    }
  }
};
