# Discord Bot - Feature-Rich sa Srpskim Odgovorima

Kompletan Discord bot napravljen sa discord.js v14+ koji podržava i slash i prefix komande, sa svim odgovorima na srpskom jeziku.

## 🌟 Glavne Funkcionalnosti

### ✨ Osnovne karakteristike
- **Dual Command Support**: Podržava i slash komande (`/`) i prefix komande (`.`)
- **Srpski odgovori**: Sve poruke i embeds su na srpskom jeziku
- **Modularnost**: Laka nadogradnja i dodavanje novih komandi
- **Whitelist sistem**: Zaštita moderatorskih komandi
- **Persistent data**: JSON storage za sve podatke

### 🎯 Specijalni Sistemi

#### Adrenalin Support Sistem
Automatski dodeljuje `Supporter` rolu korisnicima koji stave `/adrenalin` u svoj Discord status:
- ✅ Automatska detekcija kada korisnik doda `/adrenalin` u status
- ✅ Dodeljuje Supporter rolu
- ✅ Šalje embed notifikaciju u pode šeni kanal
- ✅ Automatski uklanja rolu kada korisnik skloni status

#### TempVoice Sistem
Automatsko kreiranje privremenih glasovnih kanala:
- 📞 Korisnik ulazi u TempVoice kanal → automatski se kreira novi kanal
- 👑 Vlasnik kanala dobija punu kontrolu
- 🎮 Kontrolna tabla sa 10 dugmadi:
  - 🔒 **Zaključaj** - Zaključaj kanal
  - 🔓 **Otključaj** - Otključaj kanal
  - 🙈 **Sakrij** - Sakrij kanal od svih
  - 👁️ **Prikaži** - Prikaži kanal svima
  - 👑 **Preuzmi vlasništvo** - Prebaci vlasništvo
  - ✏️ **Preimenuj** - Preimenuj kanal
  - 🎚️ **Limit** - Postavi limit korisnika
  - ✅ **Dozvoli** - Dozvoli određenom korisniku
  - ❌ **Odbij** - Odbij određenog korisnika
  - 🗑️ **Obriši** - Obriši kanal
- 🗑️ Automatsko brisanje kada svi korisnici napuste kanal

### 📝 Kategorije Komandi

#### 🛠️ Utility (Korisne)
- `autoreact` - Upravljanje automatskim reakcijama
- `backup` - Kreiranje i upravljanje sigurnosnim kopijama
- `botactivity` - Dinamičko postavljanje statusa bota
- `channelstats` - Statistike kanala
- `starboard` - Sistem za istaknute poruke
- `steal` - Preuzimanje emoji i stickera
- `voice` - Glasovna statistika i leaderboard

#### 📝 General (Opšte)
- `avatar` - Prikaži avatar korisnika
- `banner` - Prikaži banner korisnika
- `botinfo` - Informacije o botu
- `giveaway` - Sistem giveaway-a
- `help` - Interaktivni help meni
- `invites` - Sistem pozivnica
- `leaderboard` - Top liste (balance, levels, messages, invites, voice)
- `profile` - Korisnički profil
- `rank` - Rang korisnika
- `reminder` - Podsetnici
- `serverinfo` - Informacije o serveru
- `snipe` - Prikaz obrisanih poruka
- `stats` - Statistike servera
- `suggestion` - Sistem predloga

#### 🎮 Fun (Zabavne)
- `hug` - Zagrli nekog (sa random gifom)
- `kiss` - Poljubi nekog (sa random gifom)
- `ship` - Proveri kompatibilnost
- `marriage` - Kompletan sistem venčanja
- `rps` - Kamen, papir, makaze
- `tictactoe` - X-O igra
- `connectfour` - Četiri u nizu
- `hangman` - Vešala
- `wordle` - Wordle igra
- `2048` - 2048 igra

#### 🛡️ Moderation (Moderacija - Whitelist)
- `ban` - Banuj korisnika
- `kick` - Izbaci korisnika
- `timeout` - Stavi korisnika u timeout
- `warn` - Upozori korisnika
- `purge` - Obriši poruke
- `nuke` - Resetuj kanal
- `role` - Dodeli ili ukloni rolu
- `slowmode` - Postavi slow mode
- `tempban` - Privremeni ban
- `temprole` - Privremena rola
- `history` - Istorija kazni korisnika

#### 🎫 Tickets (Tiketi)
- `tpanel` - Kreira ticket panel
- `tclose` - Zatvara tiket
- `tadd` - Dodaje korisnika
- `tremove` - Uklanja korisnika
- `trename` - Preimenuje tiket
- `ttransfer` - Prenosi tiket
- `tpriority` - Postavlja prioritet
- `tstats` - Statistike tiketa
- `tblacklist` - Upravljanje blacklistom

#### 🔒 Security (Bezbednost)
- `whitelist` - Upravljanje whitelist sistemom
- `config` - Podešavanja bezbednosti
- `setthreshold` - Pragovi detekcije (anti-raid)
- `snapshotassets` - Snapshot server resursa

## 🚀 Instalacija

### Preduslov
- Node.js v18.0.0 ili noviji
- Discord Bot Token
- Discord Application sa aktiviranim intents

### Korak 1: Kloniranje
```bash
git clone <your-repo>
cd discord-bot
npm install
```

### Korak 2: Konfiguracija

Otvori `config.json` i popuni sledeće:

```json
{
  "token": "TVOJ_BOT_TOKEN",
  "clientId": "TVOJ_CLIENT_ID",
  "prefix": ".",
  "roles": {
    "supporterId": "ID_SUPPORTER_ROLE"
  },
  "channels": {
    "adrenalinSupportId": "ID_SUPPORT_KANALA",
    "tempVoiceId": "ID_TEMPVOICE_KANALA"
  }
}
```

### Korak 3: Discord Developer Portal Setup

1. Idi na [Discord Developer Portal](https://discord.com/developers/applications)
2. Kreiraj novu aplikaciju ili izaberi postojeću
3. U **Bot** sekciji:
   - Kreiraj bota
   - Kopiraj token i stavi u `config.json`
   - Omogući sledeće **Privileged Gateway Intents**:
     - ✅ PRESENCE INTENT
     - ✅ SERVER MEMBERS INTENT
     - ✅ MESSAGE CONTENT INTENT

4. U **OAuth2 > General** sekciji:
   - Kopiraj Client ID i stavi u `config.json`

5. U **OAuth2 > URL Generator** sekciji:
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions:
     - Administrator (ili specifične permisije koje ti trebaju)
   - Kopiraj Generated URL i koristi ga za dodavanje bota na server

### Korak 4: Pokretanje

```bash
npm start
# ili
node bot.js
```

Bot će automatski:
- Učitati sve komande iz `commands/` foldera
- Registrovati sve slash komande
- Učitati sve event handlers
- Kreirati potrebne `data/` foldere

## 📁 Struktura Projekta

```
discord-bot/
├── bot.js                 # Glavni fajl bota
├── config.json            # Konfiguracija
├── package.json           # Dependencije
│
├── commands/              # Sve komande po kategorijama
│   ├── utility/          # Utility komande
│   ├── general/          # Opšte komande
│   ├── fun/              # Zabavne komande
│   ├── moderation/       # Moderatorske komande
│   ├── tickets/          # Ticket sistem
│   ├── security/         # Bezbednosne komande
│   └── owner/            # Owner-only komande
│
├── events/                # Discord event handlers
│   ├── ready.js          # Bot ready event
│   ├── messageCreate.js  # Prefix komande
│   ├── interactionCreate.js  # Slash komande i buttons
│   ├── presenceUpdate.js     # Adrenalin Support
│   └── voiceStateUpdate.js   # TempVoice sistem
│
├── systems/               # Glavni sistemi
│   ├── adrenalinSupport.js   # Adrenalin Support sistem
│   └── tempVoice.js          # TempVoice sistem
│
├── utils/                 # Pomoćne funkcije
│   ├── embedBuilder.js   # Kreiranje embedova
│   ├── whitelist.js      # Whitelist funkcije
│   ├── dataManager.js    # Upravljanje JSON podacima
│   ├── gifs.js           # Random gifovi
│   └── logger.js         # Logging sistem
│
└── data/                  # Persistent storage (auto-generated)
    ├── backups/          # Server backups
    ├── tickets/          # Ticket data
    ├── users/            # User data
    ├── whitelist.json    # Whitelist data
    ├── autoreact.json    # AutoReact data
    └── ...               # Ostali data fajlovi
```

## 🔧 Kako Dodati Novu Komandu

### 1. Kreiraj novi fajl u odgovarajućoj kategoriji

Na primer: `commands/general/mojanov akomanda.js`

```javascript
const { SlashCommandBuilder } = require('discord.js');
const { createEmbed, successEmbed, errorEmbed } = require('../../utils/embedBuilder');

module.exports = {
  // Definicija slash komande
  data: new SlashCommandBuilder()
    .setName('mojakomanda')
    .setDescription('Opis moje komande'),

  // Izvršavanje slash komande
  async execute(interaction) {
    const embed = createEmbed('default', {
      title: 'Moja Komanda',
      description: 'Ovo radi moja komanda!',
      user: interaction.user
    });

    await interaction.reply({ embeds: [embed] });
  },

  // Izvršavanje prefix komande
  async executePrefix(message, args) {
    const embed = createEmbed('default', {
      title: 'Moja Komanda',
      description: 'Ovo radi moja komanda!',
      user: message.author
    });

    await message.reply({ embeds: [embed] });
  }
};
```

### 2. Bot će automatski:
- ✅ Učitati komandu pri pokretanju
- ✅ Registrovati slash komandu
- ✅ Omogućiti i prefix i slash verziju

## 🎨 Kreiranje Embedova

Koristi builtin embed funkcije iz `utils/embedBuilder.js`:

```javascript
const { createEmbed, successEmbed, errorEmbed, warningEmbed, infoEmbed } = require('../utils/embedBuilder');

// Osnovni embed
const embed = createEmbed('default', {
  title: 'Naslov',
  description: 'Opis',
  user: interaction.user,  // Automatski dodaje footer sa korisnikom
  fields: [
    { name: 'Polje 1', value: 'Vrednost 1', inline: true },
    { name: 'Polje 2', value: 'Vrednost 2', inline: true }
  ],
  thumbnail: 'URL',
  image: 'URL'
});

// Brze funkcije
successEmbed('Uspešno izvršeno!', user);
errorEmbed('Greška!', user);
warningEmbed('Upozorenje!', user);
infoEmbed('Informacija!', user);
```

## 🔐 Whitelist Sistem

### Dodavanje korisnika/role u whitelist

```
.whitelist add user @korisnik
.whitelist add role @rola
```

ili slash:

```
/whitelist add user @korisnik
/whitelist add role @rola
```

### Lista whitelist-ovanih

```
.whitelist list
```

### Uklanjanje iz whitelista

```
.whitelist remove user @korisnik
.whitelist remove role @rola
```

### Provera u kodu

```javascript
const { isWhitelisted } = require('../utils/whitelist');

if (!isWhitelisted(member)) {
  return interaction.reply('Nemaš dozvolu!');
}
```

## 💾 Persistent Data

Koristi `DataManager` klasu za lako upravljanje JSON podacima:

```javascript
const DataManager = require('../utils/dataManager');
const myData = new DataManager('myfile.json');

// Čitanje
myData.load();
const value = myData.get('key', 'default');

// Pisanje
myData.set('key', 'value');

// Brisanje
myData.delete('key');

// Sve
const all = myData.all();
```

## 🎯 Postavljanje Sistema

### Adrenalin Support
1. Kreiraj `Supporter` rolu na serveru
2. Kreiraj kanal za notifikacije
3. U `config.json` postavi:
   - `roles.supporterId` - ID Supporter role
   - `channels.adrenalinSupportId` - ID kanala za notifikacije

### TempVoice
1. Kreiraj glasovni kanal (npr. "➕ Kreiraj Kanal")
2. U `config.json` postavi:
   - `channels.tempVoiceId` - ID tog kanala
3. Korisnici koji uđu u taj kanal automatski dobijaju svoj privremeni kanal!

## 🐛 Troubleshooting

### Bot se ne pokreće
- Proveri da li si popunio `token` i `clientId` u `config.json`
- Proveri da li su svi intents omogućeni u Discord Developer Portal

### Slash komande se ne pojavljuju
- Sačekaj 1-2 minuta nakon pokretanja
- Proveri Discord server permisije
- Ponovo pozovi bota sa novim invite linkom

### Prefix komande ne rade
- Proveri da li bot ima permisiju za čitanje poruka
- Proveri da li je `MESSAGE_CONTENT` intent omogućen

### Adrenalin Support ne radi
- Proveri da li je `PRESENCE` intent omogućen
- Proveri da li si postavio `supporterId` i `adrenalinSupportId` u config

### TempVoice ne kreira kanale
- Proveri da li bot ima permisije za kreiranje kanala
- Proveri da li si postavio `tempVoiceId` u config

## 📝 Napomene

- **Sve komande** rade i sa slash (`/`) i prefix (`.`) formatom
- **Svi odgovori** su na srpskom jeziku, bez obzira na format komande
- **Whitelist sistem** štiti sve moderatorske komande
- **Admin permisije** uvek imaju pristup svim komandama
- **Data fajlovi** se automatski kreiraju pri prvom pokretanju

## 🤝 Doprinos

Za dodavanje novih komandi ili sistema, prateći modularne pattern prikazan u postojećim komandama.

## 📄 Licenca

MIT

---

**Bot napravljen sa ❤️ koristeći discord.js v14+**
