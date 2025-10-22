const { Client, GatewayIntentBits, Collection, Partials, REST, Routes } = require('discord.js');
const fs = require('fs-extra');
const path = require('path');
const config = require('./config.json');
const { logger } = require('./utils/logger');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.DirectMessages
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction,
    Partials.User,
    Partials.GuildMember
  ]
});

client.commands = new Collection();
client.config = config;

async function loadCommands() {
  const commandCategories = ['utility', 'general', 'fun', 'moderation', 'tickets', 'security', 'owner'];
  const commands = [];

  for (const category of commandCategories) {
    const categoryPath = path.join(__dirname, 'commands', category);
    if (!fs.existsSync(categoryPath)) continue;

    const commandFiles = fs.readdirSync(categoryPath).filter(file => file.endsWith('.js'));
    
    for (const file of commandFiles) {
      const command = require(path.join(categoryPath, file));
      client.commands.set(command.data.name, command);
      commands.push(command.data.toJSON());
      logger.info(`Učitana komanda: ${command.data.name} (${category})`);
    }
  }

  return commands;
}

async function loadEvents() {
  const eventsPath = path.join(__dirname, 'events');
  if (!fs.existsSync(eventsPath)) return;

  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

  for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    logger.info(`Učitan event: ${event.name}`);
  }
}

async function registerSlashCommands(commands) {
  try {
    const rest = new REST({ version: '10' }).setToken(config.token);
    
    logger.info('Počinjem registraciju slash komandi...');
    
    await rest.put(
      Routes.applicationCommands(config.clientId),
      { body: commands }
    );
    
    logger.success('Uspešno registrovane sve slash komande!');
  } catch (error) {
    logger.error('Greška pri registraciji slash komandi:', error);
  }
}

async function initialize() {
  try {
    fs.ensureDirSync('./data');
    fs.ensureDirSync('./data/backups');
    fs.ensureDirSync('./data/tickets');
    fs.ensureDirSync('./data/users');
    
    const dataFiles = [
      'whitelist.json',
      'autoreact.json',
      'botactivity.json',
      'channelstats.json',
      'starboard.json',
      'voice.json',
      'invites.json',
      'warnings.json',
      'tempchannels.json',
      'reminders.json',
      'marriages.json',
      'tickets.json',
      'security.json'
    ];

    for (const file of dataFiles) {
      const filePath = path.join('./data', file);
      if (!fs.existsSync(filePath)) {
        fs.writeJsonSync(filePath, {});
      }
    }

    await loadEvents();
    const commands = await loadCommands();
    await registerSlashCommands(commands);

    await client.login(config.token);
  } catch (error) {
    logger.error('Greška pri inicijalizaciji bota:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', error => {
  logger.error('Unhandled promise rejection:', error);
});

process.on('uncaughtException', error => {
  logger.error('Uncaught exception:', error);
});

initialize();
