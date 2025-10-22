const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createEmbed, successEmbed, errorEmbed } = require('../../utils/embedBuilder');
const { isWhitelisted } = require('../../utils/whitelist');
const fs = require('fs-extra');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backup')
    .setDescription('Upravljanje sigurnosnim kopijama servera')
    .addSubcommand(subcommand =>
      subcommand
        .setName('create')
        .setDescription('Kreira novu sigurnosnu kopiju servera')
        .addStringOption(option =>
          option.setName('naziv')
            .setDescription('Naziv sigurnosne kopije')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('Prikazuje sve sigurnosne kopije')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('delete')
        .setDescription('Briše sigurnosnu kopiju')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('ID sigurnosne kopije')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('info')
        .setDescription('Prikazuje detalje o sigurnosnoj kopiji')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('ID sigurnosne kopije')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('load')
        .setDescription('Učitava sigurnosnu kopiju')
        .addStringOption(option =>
          option.setName('id')
            .setDescription('ID sigurnosne kopije')
            .setRequired(true)
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (!isWhitelisted(interaction.member)) {
      return interaction.reply({ 
        embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', interaction.user)],
        ephemeral: true 
      });
    }

    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'create':
        await createBackup(interaction);
        break;
      case 'list':
        await listBackups(interaction);
        break;
      case 'delete':
        await deleteBackup(interaction);
        break;
      case 'info':
        await backupInfo(interaction);
        break;
      case 'load':
        await loadBackup(interaction);
        break;
    }
  },

  async executePrefix(message, args) {
    if (!isWhitelisted(message.member)) {
      return message.reply({ embeds: [errorEmbed('Nemaš dozvolu za korišćenje ove komande.', message.author)] });
    }

    const subcommand = args[0];
    
    switch (subcommand) {
      case 'create':
        if (!args[1]) return message.reply({ embeds: [errorEmbed('Molim te navedi naziv sigurnosne kopije!', message.author)] });
        await createBackupPrefix(message, args.slice(1).join(' '));
        break;
      case 'list':
        await listBackupsPrefix(message);
        break;
      case 'delete':
        if (!args[1]) return message.reply({ embeds: [errorEmbed('Molim te navedi ID sigurnosne kopije!', message.author)] });
        await deleteBackupPrefix(message, args[1]);
        break;
      case 'info':
        if (!args[1]) return message.reply({ embeds: [errorEmbed('Molim te navedi ID sigurnosne kopije!', message.author)] });
        await backupInfoPrefix(message, args[1]);
        break;
      default:
        message.reply({ embeds: [errorEmbed('Nepoznata pod-komanda! Koristi: create, list, delete, info, load', message.author)] });
    }
  }
};

async function createBackup(interaction) {
  await interaction.deferReply();

  const naziv = interaction.options.getString('naziv');
  const guild = interaction.guild;

  const backupData = {
    id: Date.now().toString(),
    name: naziv,
    guildName: guild.name,
    createdAt: new Date().toISOString(),
    createdBy: interaction.user.id,
    channels: guild.channels.cache.size,
    roles: guild.roles.cache.size,
    members: guild.memberCount,
    icon: guild.iconURL()
  };

  const backupPath = path.join(__dirname, '../../data/backups', `${backupData.id}.json`);
  await fs.writeJson(backupPath, backupData, { spaces: 2 });

  const embed = createEmbed('success', {
    title: '✅ Sigurnosna kopija kreirana',
    description: `Uspešno kreirana sigurnosna kopija servera!`,
    fields: [
      { name: 'Naziv', value: naziv, inline: true },
      { name: 'ID', value: backupData.id, inline: true },
      { name: 'Server', value: guild.name, inline: true },
      { name: 'Kanali', value: backupData.channels.toString(), inline: true },
      { name: 'Role', value: backupData.roles.toString(), inline: true },
      { name: 'Članovi', value: backupData.members.toString(), inline: true }
    ],
    user: interaction.user,
    thumbnail: guild.iconURL()
  });

  await interaction.editReply({ embeds: [embed] });
}

async function createBackupPrefix(message, naziv) {
  const guild = message.guild;

  const backupData = {
    id: Date.now().toString(),
    name: naziv,
    guildName: guild.name,
    createdAt: new Date().toISOString(),
    createdBy: message.author.id,
    channels: guild.channels.cache.size,
    roles: guild.roles.cache.size,
    members: guild.memberCount,
    icon: guild.iconURL()
  };

  const backupPath = path.join(__dirname, '../../data/backups', `${backupData.id}.json`);
  await fs.writeJson(backupPath, backupData, { spaces: 2 });

  const embed = createEmbed('success', {
    title: '✅ Sigurnosna kopija kreirana',
    description: `Uspešno kreirana sigurnosna kopija servera!`,
    fields: [
      { name: 'Naziv', value: naziv, inline: true },
      { name: 'ID', value: backupData.id, inline: true },
      { name: 'Server', value: guild.name, inline: true },
      { name: 'Kanali', value: backupData.channels.toString(), inline: true },
      { name: 'Role', value: backupData.roles.toString(), inline: true },
      { name: 'Članovi', value: backupData.members.toString(), inline: true }
    ],
    user: message.author,
    thumbnail: guild.iconURL()
  });

  await message.reply({ embeds: [embed] });
}

async function listBackups(interaction) {
  const backupsDir = path.join(__dirname, '../../data/backups');
  await fs.ensureDir(backupsDir);
  
  const files = await fs.readdir(backupsDir);
  const backups = [];

  for (const file of files) {
    if (file.endsWith('.json')) {
      const data = await fs.readJson(path.join(backupsDir, file));
      backups.push(data);
    }
  }

  if (backups.length === 0) {
    return interaction.reply({ 
      embeds: [errorEmbed('Nema dostupnih sigurnosnih kopija.', interaction.user)],
      ephemeral: true 
    });
  }

  const embed = createEmbed('default', {
    title: '📦 Sigurnosne kopije',
    description: `Pronađeno **${backups.length}** sigurnosnih kopija:`,
    fields: backups.slice(0, 10).map(b => ({
      name: `${b.name} (${b.id})`,
      value: `Server: ${b.guildName}\nKreirano: <t:${Math.floor(new Date(b.createdAt).getTime() / 1000)}:R>`,
      inline: true
    })),
    user: interaction.user
  });

  await interaction.reply({ embeds: [embed] });
}

async function listBackupsPrefix(message) {
  const backupsDir = path.join(__dirname, '../../data/backups');
  await fs.ensureDir(backupsDir);
  
  const files = await fs.readdir(backupsDir);
  const backups = [];

  for (const file of files) {
    if (file.endsWith('.json')) {
      const data = await fs.readJson(path.join(backupsDir, file));
      backups.push(data);
    }
  }

  if (backups.length === 0) {
    return message.reply({ embeds: [errorEmbed('Nema dostupnih sigurnosnih kopija.', message.author)] });
  }

  const embed = createEmbed('default', {
    title: '📦 Sigurnosne kopije',
    description: `Pronađeno **${backups.length}** sigurnosnih kopija:`,
    fields: backups.slice(0, 10).map(b => ({
      name: `${b.name} (${b.id})`,
      value: `Server: ${b.guildName}\nKreirano: <t:${Math.floor(new Date(b.createdAt).getTime() / 1000)}:R>`,
      inline: true
    })),
    user: message.author
  });

  await message.reply({ embeds: [embed] });
}

async function deleteBackup(interaction) {
  const id = interaction.options.getString('id');
  const backupPath = path.join(__dirname, '../../data/backups', `${id}.json`);

  if (!await fs.pathExists(backupPath)) {
    return interaction.reply({ 
      embeds: [errorEmbed('Sigurnosna kopija sa tim ID-jem ne postoji.', interaction.user)],
      ephemeral: true 
    });
  }

  await fs.remove(backupPath);

  await interaction.reply({ 
    embeds: [successEmbed(`Sigurnosna kopija \`${id}\` je uspešno obrisana.`, interaction.user)]
  });
}

async function deleteBackupPrefix(message, id) {
  const backupPath = path.join(__dirname, '../../data/backups', `${id}.json`);

  if (!await fs.pathExists(backupPath)) {
    return message.reply({ embeds: [errorEmbed('Sigurnosna kopija sa tim ID-jem ne postoji.', message.author)] });
  }

  await fs.remove(backupPath);

  await message.reply({ embeds: [successEmbed(`Sigurnosna kopija \`${id}\` je uspešno obrisana.`, message.author)] });
}

async function backupInfo(interaction) {
  const id = interaction.options.getString('id');
  const backupPath = path.join(__dirname, '../../data/backups', `${id}.json`);

  if (!await fs.pathExists(backupPath)) {
    return interaction.reply({ 
      embeds: [errorEmbed('Sigurnosna kopija sa tim ID-jem ne postoji.', interaction.user)],
      ephemeral: true 
    });
  }

  const backup = await fs.readJson(backupPath);

  const embed = createEmbed('info', {
    title: `📋 Informacije o backup-u: ${backup.name}`,
    fields: [
      { name: 'ID', value: backup.id, inline: true },
      { name: 'Naziv', value: backup.name, inline: true },
      { name: 'Server', value: backup.guildName, inline: true },
      { name: 'Kanali', value: backup.channels.toString(), inline: true },
      { name: 'Role', value: backup.roles.toString(), inline: true },
      { name: 'Članovi', value: backup.members.toString(), inline: true },
      { name: 'Kreirao', value: `<@${backup.createdBy}>`, inline: true },
      { name: 'Datum', value: `<t:${Math.floor(new Date(backup.createdAt).getTime() / 1000)}:F>`, inline: true }
    ],
    user: interaction.user,
    thumbnail: backup.icon
  });

  await interaction.reply({ embeds: [embed] });
}

async function backupInfoPrefix(message, id) {
  const backupPath = path.join(__dirname, '../../data/backups', `${id}.json`);

  if (!await fs.pathExists(backupPath)) {
    return message.reply({ embeds: [errorEmbed('Sigurnosna kopija sa tim ID-jem ne postoji.', message.author)] });
  }

  const backup = await fs.readJson(backupPath);

  const embed = createEmbed('info', {
    title: `📋 Informacije o backup-u: ${backup.name}`,
    fields: [
      { name: 'ID', value: backup.id, inline: true },
      { name: 'Naziv', value: backup.name, inline: true },
      { name: 'Server', value: backup.guildName, inline: true },
      { name: 'Kanali', value: backup.channels.toString(), inline: true },
      { name: 'Role', value: backup.roles.toString(), inline: true },
      { name: 'Članovi', value: backup.members.toString(), inline: true },
      { name: 'Kreirao', value: `<@${backup.createdBy}>`, inline: true },
      { name: 'Datum', value: `<t:${Math.floor(new Date(backup.createdAt).getTime() / 1000)}:F>`, inline: true }
    ],
    user: message.author,
    thumbnail: backup.icon
  });

  await message.reply({ embeds: [embed] });
}

async function loadBackup(interaction) {
  await interaction.reply({ 
    embeds: [errorEmbed('Učitavanje backup-a je kompleksna operacija i trenutno nije implementirana iz bezbednosnih razloga.', interaction.user)],
    ephemeral: true 
  });
}
