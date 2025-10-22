import { Client, GatewayIntentBits, Collection, Partials, REST, Routes } from 'discord.js';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let config;
try {
  const configData = await fs.readFile('./config.json', 'utf-8');
  config = JSON.parse(configData);
} catch (error) {
  logger.error('Greška pri čitanju config.json:', error);
  process.exit(1);
}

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
      const filePath = path.join(categoryPath, file);
      const fileUrl = `file://${filePath}`;
      const command = await import(fileUrl);
      const cmd = command.default || command;
      client.commands.set(cmd.data.name, cmd);
      commands.push(cmd.data.toJSON());
      logger.info(`Učitana komanda: ${cmd.data.name} (${category})`);
    }
  }

  return commands;
}

async function loadEvents() {
  const eventsPath = path.join(__dirname, 'events');
  if (!fs.existsSync(eventsPath)) return;

  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const fileUrl = `file://${filePath}`;
    const event = await import(fileUrl);
    const evt = event.default || event;
    
    if (evt.once) {
      client.once(evt.name, (...args) => evt.execute(...args, client));
    } else {
      client.on(evt.name, (...args) => evt.execute(...args, client));
    }
    logger.info(`Učitan event: ${evt.name}`);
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
