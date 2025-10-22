const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed, successEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { 
  getWhitelist, 
  addUserToWhitelist, 
  removeUserFromWhitelist,
  addRoleToWhitelist,
  removeRoleFromWhitelist 
} = require('../../utils/whitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('whitelist')
    .setDescription('Upravljanje whitelist sistemom')
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('Prikazuje whitelist listu')
    )
    .addSubcommandGroup(group =>
      group
        .setName('add')
        .setDescription('Dodaje u whitelist')
        .addSubcommand(subcommand =>
          subcommand
            .setName('user')
            .setDescription('Dodaje korisnika u whitelist')
            .addUserOption(option =>
              option.setName('korisnik')
                .setDescription('Korisnik kojeg želiš dodati')
                .setRequired(true)
            )
        )
        .addSubcommand(subcommand =>
          subcommand
            .setName('role')
            .setDescription('Dodaje rolu u whitelist')
            .addRoleOption(option =>
              option.setName('rola')
                .setDescription('Rola koju želiš dodati')
                .setRequired(true)
            )
        )
    )
    .addSubcommandGroup(group =>
      group
        .setName('remove')
        .setDescription('Uklanja iz whitelista')
        .addSubcommand(subcommand =>
          subcommand
            .setName('user')
            .setDescription('Uklanja korisnika iz whitelista')
            .addUserOption(option =>
              option.setName('korisnik')
                .setDescription('Korisnik kojeg želiš ukloniti')
                .setRequired(true)
            )
        )
        .addSubcommand(subcommand =>
          subcommand
            .setName('role')
            .setDescription('Uklanja rolu iz whitelista')
            .addRoleOption(option =>
              option.setName('rola')
                .setDescription('Rola koju želiš ukloniti')
                .setRequired(true)
            )
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Samo administratori mogu upravljati whitelistom.', interaction.user)],
        ephemeral: true 
      });
    }

    const subcommandGroup = interaction.options.getSubcommandGroup();
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'list') {
      const whitelist = getWhitelist();
      
      const usersText = whitelist.users && whitelist.users.length > 0 
        ? whitelist.users.map(id => `<@${id}>`).join('\n') 
        : 'Nema whitelistovanih korisnika';
      
      const rolesText = whitelist.roles && whitelist.roles.length > 0
        ? whitelist.roles.map(id => `<@&${id}>`).join('\n')
        : 'Nema whitelistovanih rola';

      const embed = createEmbed('default', {
        title: '📋 Whitelist Lista',
        fields: [
          { name: '👥 Korisnici', value: usersText, inline: false },
          { name: '🎭 Role', value: rolesText, inline: false }
        ],
        user: interaction.user
      });

      return interaction.reply({ embeds: [embed] });
    }

    if (subcommandGroup === 'add') {
      if (subcommand === 'user') {
        const user = interaction.options.getUser('korisnik');
        const success = addUserToWhitelist(user.id);
        
        if (success) {
          return interaction.reply({ 
            embeds: [successEmbed(`Korisnik ${user} je uspešno dodat u whitelist!`, interaction.user)]
          });
        } else {
          return interaction.reply({ 
            embeds: [errorEmbed('Korisnik je već u whitelistu.', interaction.user)],
            ephemeral: true 
          });
        }
      } else if (subcommand === 'role') {
        const role = interaction.options.getRole('rola');
        const success = addRoleToWhitelist(role.id);
        
        if (success) {
          return interaction.reply({ 
            embeds: [successEmbed(`Rola ${role} je uspešno dodata u whitelist!`, interaction.user)]
          });
        } else {
          return interaction.reply({ 
            embeds: [errorEmbed('Rola je već u whitelistu.', interaction.user)],
            ephemeral: true 
          });
        }
      }
    }

    if (subcommandGroup === 'remove') {
      if (subcommand === 'user') {
        const user = interaction.options.getUser('korisnik');
        const success = removeUserFromWhitelist(user.id);
        
        if (success) {
          return interaction.reply({ 
            embeds: [successEmbed(`Korisnik ${user} je uspešno uklonjen iz whitelista!`, interaction.user)]
          });
        } else {
          return interaction.reply({ 
            embeds: [errorEmbed('Korisnik nije u whitelistu.', interaction.user)],
            ephemeral: true 
          });
        }
      } else if (subcommand === 'role') {
        const role = interaction.options.getRole('rola');
        const success = removeRoleFromWhitelist(role.id);
        
        if (success) {
          return interaction.reply({ 
            embeds: [successEmbed(`Rola ${role} je uspešno uklonjena iz whitelista!`, interaction.user)]
          });
        } else {
          return interaction.reply({ 
            embeds: [errorEmbed('Rola nije u whitelistu.', interaction.user)],
            ephemeral: true 
          });
        }
      }
    }
  },

  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply({ embeds: [errorEmbed('Samo administratori mogu upravljati whitelistom.', message.author)] });
    }

    const subcommand = args[0];

    if (subcommand === 'list') {
      const whitelist = getWhitelist();
      
      const usersText = whitelist.users && whitelist.users.length > 0 
        ? whitelist.users.map(id => `<@${id}>`).join('\n') 
        : 'Nema whitelistovanih korisnika';
      
      const rolesText = whitelist.roles && whitelist.roles.length > 0
        ? whitelist.roles.map(id => `<@&${id}>`).join('\n')
        : 'Nema whitelistovanih rola';

      const embed = createEmbed('default', {
        title: '📋 Whitelist Lista',
        fields: [
          { name: '👥 Korisnici', value: usersText, inline: false },
          { name: '🎭 Role', value: rolesText, inline: false }
        ],
        user: message.author
      });

      return message.reply({ embeds: [embed] });
    }

    if (subcommand === 'add') {
      const type = args[1]; // 'user' or 'role'
      
      if (type === 'user') {
        const user = message.mentions.users.first();
        if (!user) {
          return message.reply({ embeds: [errorEmbed('Molim te označi korisnika!', message.author)] });
        }
        
        const success = addUserToWhitelist(user.id);
        if (success) {
          return message.reply({ embeds: [successEmbed(`Korisnik ${user} je uspešno dodat u whitelist!`, message.author)] });
        } else {
          return message.reply({ embeds: [errorEmbed('Korisnik je već u whitelistu.', message.author)] });
        }
      } else if (type === 'role') {
        const role = message.mentions.roles.first();
        if (!role) {
          return message.reply({ embeds: [errorEmbed('Molim te označi rolu!', message.author)] });
        }
        
        const success = addRoleToWhitelist(role.id);
        if (success) {
          return message.reply({ embeds: [successEmbed(`Rola ${role} je uspešno dodata u whitelist!`, message.author)] });
        } else {
          return message.reply({ embeds: [errorEmbed('Rola je već u whitelistu.', message.author)] });
        }
      }
    }

    if (subcommand === 'remove') {
      const type = args[1];
      
      if (type === 'user') {
        const user = message.mentions.users.first();
        if (!user) {
          return message.reply({ embeds: [errorEmbed('Molim te označi korisnika!', message.author)] });
        }
        
        const success = removeUserFromWhitelist(user.id);
        if (success) {
          return message.reply({ embeds: [successEmbed(`Korisnik ${user} je uspešno uklonjen iz whitelista!`, message.author)] });
        } else {
          return message.reply({ embeds: [errorEmbed('Korisnik nije u whitelistu.', message.author)] });
        }
      } else if (type === 'role') {
        const role = message.mentions.roles.first();
        if (!role) {
          return message.reply({ embeds: [errorEmbed('Molim te označi rolu!', message.author)] });
        }
        
        const success = removeRoleFromWhitelist(role.id);
        if (success) {
          return message.reply({ embeds: [successEmbed(`Rola ${role} je uspešno uklonjena iz whitelista!`, message.author)] });
        } else {
          return message.reply({ embeds: [errorEmbed('Rola nije u whitelistu.', message.author)] });
        }
      }
    }

    return message.reply({ embeds: [errorEmbed('Nepoznata pod-komanda! Koristi: list, add user/role, remove user/role', message.author)] });
  }
};
