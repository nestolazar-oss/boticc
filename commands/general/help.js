import { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
import { createEmbed } from '../../utils/embedBuilder.js';
import config from '../../config.json' assert { type: 'json' };

const categories = {
  utility: {
    name: 'Utility',
    emoji: '🛠️',
    description: 'Korisne komande za upravljanje serverom',
    commands: [
      { name: 'autoreact', desc: 'Upravljanje automatskim reakcijama' },
      { name: 'backup', desc: 'Kreiranje i upravljanje sigurnosnim kopijama' },
      { name: 'botactivity', desc: 'Postavljanje statusa bota' },
      { name: 'channelstats', desc: 'Statistike kanala' },
      { name: 'starboard', desc: 'Sistem za istaknutevesti poruke' },
      { name: 'steal', desc: 'Preuzimanje emoji i sticker-a' },
      { name: 'voice', desc: 'Glasovna statistika' }
    ]
  },
  general: {
    name: 'General',
    emoji: '📝',
    description: 'Opšte komande',
    commands: [
      { name: 'avatar', desc: 'Prikazuje avatar korisnika' },
      { name: 'banner', desc: 'Prikazuje banner korisnika' },
      { name: 'botinfo', desc: 'Informacije o botu' },
      { name: 'help', desc: 'Prikazuje ovaj meni' },
      { name: 'invites', desc: 'Sistem pozivnica' },
      { name: 'leaderboard', desc: 'Top liste servera' },
      { name: 'profile', desc: 'Korisnički profil' },
      { name: 'rank', desc: 'Rang korisnika' },
      { name: 'serverinfo', desc: 'Informacije o serveru' },
      { name: 'stats', desc: 'Statistike servera' }
    ]
  },
  fun: {
    name: 'Fun',
    emoji: '🎮',
    description: 'Zabavne komande i igre',
    commands: [
      { name: 'hug', desc: 'Zagrli nekog' },
      { name: 'kiss', desc: 'Poljubi nekog' },
      { name: 'ship', desc: 'Proveri kompatibilnost' },
      { name: 'marriage', desc: 'Sistem venčanja' },
      { name: 'rps', desc: 'Kamen, papir, makaze' },
      { name: 'tictactoe', desc: 'Igra X-O' },
      { name: 'connectfour', desc: 'Igra Četiri u nizu' },
      { name: 'hangman', desc: 'Igra Vešala' },
      { name: 'wordle', desc: 'Igra Wordle' },
      { name: '2048', desc: 'Igra 2048' }
    ]
  },
  moderation: {
    name: 'Moderation',
    emoji: '🛡️',
    description: 'Moderatorske komande (whitelist)',
    commands: [
      { name: 'ban', desc: 'Banuj korisnika' },
      { name: 'kick', desc: 'Izbaci korisnika' },
      { name: 'timeout', desc: 'Stavi korisnika u timeout' },
      { name: 'warn', desc: 'Upozori korisnika' },
      { name: 'purge', desc: 'Obriši poruke' },
      { name: 'nuke', desc: 'Resetuj kanal' },
      { name: 'role', desc: 'Dodeli ili ukloni rolu' },
      { name: 'slowmode', desc: 'Postavi slow mode' },
      { name: 'tempban', desc: 'Privremeni ban' },
      { name: 'temprole', desc: 'Privremena rola' }
    ]
  },
  tickets: {
    name: 'Tickets',
    emoji: '🎫',
    description: 'Sistem tiketa',
    commands: [
      { name: 'tpanel', desc: 'Kreira ticket panel' },
      { name: 'tclose', desc: 'Zatvara tiket' },
      { name: 'tadd', desc: 'Dodaje korisnika u tiket' },
      { name: 'tremove', desc: 'Uklanja korisnika iz tiketa' },
      { name: 'trename', desc: 'Preimenuje tiket' },
      { name: 'ttransfer', desc: 'Prenosi tiket' },
      { name: 'tpriority', desc: 'Postavlja prioritet tiketa' },
      { name: 'tstats', desc: 'Statistike tiketa' },
      { name: 'tblacklist', desc: 'Blacklist za tikete' }
    ]
  },
  security: {
    name: 'Security',
    emoji: '🔒',
    description: 'Bezbednosne komande',
    commands: [
      { name: 'whitelist', desc: 'Upravljanje whitelist sistemom' },
      { name: 'config', desc: 'Podešavanja bezbednosti' },
      { name: 'setthreshold', desc: 'Postavlja pragove detekcije' },
      { name: 'snapshotassets', desc: 'Pravi snapshot server resursa' }
    ]
  }
};

export default {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Prikazuje listu komandi'),

  async execute(interaction) {
    const embed = createEmbed('default', {
      title: '📚 Pomoć - Lista komandi',
      description: 'Izaberi kategoriju ispod da vidiš dostupne komande!\n\n' +
                   `**Prefix:** \`${config.prefix}\`\n` +
                   `**Ukupno komandi:** ${Object.values(categories).reduce((acc, cat) => acc + cat.commands.length, 0)}`,
      fields: Object.entries(categories).map(([key, cat]) => ({
        name: `${cat.emoji} ${cat.name}`,
        value: `${cat.description}\n*${cat.commands.length} komandi*`,
        inline: true
      })),
      user: interaction.user
    });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category')
      .setPlaceholder('Izaberi kategoriju...')
      .addOptions(
        Object.entries(categories).map(([key, cat]) => 
          new StringSelectMenuOptionBuilder()
            .setLabel(cat.name)
            .setDescription(cat.description)
            .setValue(key)
            .setEmoji(cat.emoji)
        )
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await interaction.reply({ embeds: [embed], components: [row] });
  },

  async executePrefix(message) {
    const embed = createEmbed('default', {
      title: '📚 Pomoć - Lista komandi',
      description: 'Evo liste svih dostupnih komandi!\n\n' +
                   `**Prefix:** \`${config.prefix}\`\n` +
                   `**Ukupno komandi:** ${Object.values(categories).reduce((acc, cat) => acc + cat.commands.length, 0)}`,
      fields: Object.entries(categories).map(([key, cat]) => ({
        name: `${cat.emoji} ${cat.name}`,
        value: `${cat.description}\n${cat.commands.map(cmd => `\`${cmd.name}\``).join(', ')}`,
        inline: false
      })),
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  },

  async handleSelect(interaction) {
    const category = categories[interaction.values[0]];
    
    const embed = createEmbed('default', {
      title: `${category.emoji} ${category.name}`,
      description: category.description + '\n\n',
      fields: category.commands.map(cmd => ({
        name: `${config.prefix}${cmd.name}`,
        value: cmd.desc,
        inline: true
      })),
      user: interaction.user
    });

    await interaction.update({ embeds: [embed] });
  }
};
