# 🤖 Discord Bot - Setup Guide

Kompletan vodič za postavljanje i korišćenje feature-rich Discord bota sa 58 komandi i dva specijalizovana sistema.

---

## 📋 Preduslovi

- **Node.js**: verzija 18.x ili novija ([preuzmi](https://nodejs.org/))
- **Discord aplikacija**: kreirana u [Discord Developer Portal](https://discord.com/developers/applications)
- **Discord server**: sa administrator pravima za testiranje

---

## 🚀 Instalacija

### 1. Kloniraj ili preuzmi projekat
```bash
git clone <repository-url>
cd discord-bot
```

### 2. Instaliraj dependencies
```bash
npm install
```

Ovo će instalirati sve potrebne pakete uključujući `discord.js` v14+.

---

## ⚙️ Konfiguracija

### 1. Kreiranje Discord Aplikacije

1. Poseti [Discord Developer Portal](https://discord.com/developers/applications)
2. Klikni **"New Application"** i daj mu ime
3. Idi na sekciju **"Bot"**
4. Klikni **"Add Bot"** i potvrdi
5. Pod **"TOKEN"** sekcijom, klikni **"Reset Token"** i kopiraj ga
6. Omogući sledeće **Privileged Gateway Intents**:
   - ✅ **PRESENCE INTENT** (za Adrenalin Support sistem)
   - ✅ **SERVER MEMBERS INTENT** (za member tracking)
   - ✅ **MESSAGE CONTENT INTENT** (za prefix komande)

### 2. Dodavanje Bota na Server

1. Idi na sekciju **"OAuth2"** → **"URL Generator"**
2. Odaberi **Scopes**:
   - ✅ `bot`
   - ✅ `applications.commands`
3. Odaberi **Bot Permissions**:
   - ✅ Administrator (ili selektuj specifične permisije)
4. Kopiraj generisani URL i otvori ga u browseru
5. Odaberi server i autorizuj bota

### 3. Konfigurisanje `config.json`

Otvori `config.json` fajl i popuni sledeće vrednosti:

```json
{
  "token": "tvoj_bot_token_ovde",
  "clientId": "tvoj_client_id_ovde",
  "prefix": ".",
  
  "colors": {
    "default": "#2596be",
    "success": "#43b581",
    "error": "#f04747",
    "warning": "#faa61a",
    "info": "#3498db",
    "fun": "#9b59b6"
  },
  
  "roles": {
    "supporterId": "id_supporter_uloge"
  },
  
  "channels": {
    "supportChannelId": "id_kanala_za_support",
    "tempVoiceChannelId": "id_tempvoice_trigger_kanala"
  },
  
  "emojis": {
    "success": "✅",
    "error": "❌",
    "warning": "⚠️",
    "loading": "⏳",
    "star": "⭐"
  }
}
```

**Kako pronaći ID-jeve:**
- Omogući **Developer Mode** u Discord Settings → Advanced → Developer Mode
- Desni klik na serveru/kanalu/ulozi → Copy ID

**Obavezna polja:**
- `token`: Bot token iz Discord Developer Portal
- `clientId`: Application ID iz Developer Portal

**Opciona polja (za specijalizovane sisteme):**
- `supporterId`: Uloga koja se automatski dodeljuje za Adrenalin Support
- `supportChannelId`: Kanal gde se šalju Adrenalin Support notifikacije
- `tempVoiceChannelId`: Trigger kanal za TempVoice sistem

---

## ▶️ Pokretanje Bota

### Standardno pokretanje
```bash
node bot.js
```

### Sa automatskim restartom (preporučeno za development)
```bash
npm install -g nodemon
nodemon bot.js
```

Kada se bot uspešno pokrene, videćeš:
```
[INFO] ✅ Bot je spreman! Ulogovan kao BotName#1234
[INFO] ✅ Ukupno učitano 58 komandi
[INFO] ✅ Učitano 8 event handlers
```

---

## 📚 Komande

Bot podržava **dva načina korišćenja**:
- **Slash komande**: `/komanda` (preporučeno)
- **Prefix komande**: `.komanda` (konfigurabilan prefix)

### 🛠️ Utility (8 komandi)

| Komanda | Opis |
|---------|------|
| `/help` | Prikazuje sve dostupne komande |
| `/ping` | Provera latencije bota |
| `/autoreact` | Automatski reaguj na poruke u kanalu |
| `/channelstats` | Statistika kanala |
| `/starboard` | Konfiguriši starboard sistem |
| `/steal` | Ukrade emoji sa servera |
| `/voice` | Kontrola voice kanala |
| `/timediff` | Izračunaj razliku između dva vremena |

### 💬 General (15 komandi)

| Komanda | Opis |
|---------|------|
| `/avatar` | Prikazuje avatar korisnika |
| `/serverinfo` | Informacije o serveru |
| `/userinfo` | Informacije o korisniku |
| `/banner` | Prikazuje banner korisnika |
| `/giveaway` | Kreira giveaway sa button interakcijom |
| `/invites` | Prati invite statistiku |
| `/leaderboard` | Top korisnici po porukazama/aktivnosti |
| `/messages` | Broj poruka korisnika |
| `/profile` | Korisnički profil sa statistikom |
| `/rank` | Rank card sa nivoom i XP-om |
| `/reminder` | Postavi podsetnik |
| `/snipe` | Prikazuje poslednju obrisanu/editovanu poruku |
| `/stats` | Detaljne bot statistike |
| `/suggestion` | Pošalji predlog sa voting sistemom |
| `/role` | Informacije o ulozi |

### 🎮 Fun (10 komandi)

| Komanda | Opis |
|---------|------|
| `/8ball` | Postavi pitanje magic 8ball-u |
| `/2048` | Igraj 2048 puzzle igru |
| `/connectfour` | Igraj Connect Four protiv drugog igrača |
| `/hangman` | Igraj Vešala |
| `/hug` | Zagrli nekog |
| `/kiss` | Poljubi nekog |
| `/marriage` | Prosi nekog za brak |
| `/rps` | Kamen-Papir-Makaze |
| `/ship` | Proveri kompatibilnost sa nekim |
| `/tictactoe` | Igraj Iks-Oks |
| `/wordle` | Igraj Wordle na srpskom |

### 🔨 Moderation (12 komandi)

| Komanda | Opis | Whitelist |
|---------|------|-----------|
| `/ban` | Banuje korisnika | ✅ |
| `/kick` | Kickuje korisnika | ✅ |
| `/purge` | Briše poruke | ✅ |
| `/nuke` | Resetuje kanal | ✅ |
| `/timeout` | Timeout korisnika | ✅ |
| `/warn` | Upozori korisnika | ✅ |
| `/warnlist` | Prikaži upozorenja | ✅ |
| `/role` | Dodaj/ukloni ulogu | ✅ |
| `/slowmode` | Postavi slowmode | ✅ |
| `/tempban` | Privremeni ban | ✅ |
| `/temprole` | Privremena uloga | ✅ |
| `/history` | Moderaciona istorija | ✅ |

### 🎫 Tickets (9 komandi)

| Komanda | Opis |
|---------|------|
| `/tpanel` | Kreira ticket panel sa button |
| `/tclose` | Zatvara ticket |
| `/tadd` | Dodaje korisnika u ticket |
| `/tremove` | Uklanja korisnika iz ticketa |
| `/trename` | Preimenuje ticket |
| `/ttransfer` | Transferuje ticket drugom korisniku |
| `/tpriority` | Postavlja prioritet ticketa |
| `/tstats` | Ticket statistika |
| `/tblacklist` | Blacklistuje korisnika od kreiranja ticketa |

### 🔐 Security (4 komande)

| Komanda | Opis |
|---------|------|
| `/whitelist` | Upravljanje whitelist sistemom |
| `/config` | Prikazuje trenutnu konfiguraciju |
| `/setthreshold` | Postavlja threshold za security |
| `/snapshotassets` | Backup server asseta (roles, channels) |

---

## 🎛️ Specijalizovani Sistemi

### 1️⃣ TempVoice Sistem

**Opis**: Automatski kreira privremene voice kanale kada korisnik uđe u određeni kanal.

**Setup:**

1. Kreiraj voice kanal (npr. "➕ Kreiraj Kanal")
2. Kopiraj ID kanala (desni klik → Copy ID)
3. Dodaj ID u `config.json` pod `channels.tempVoiceChannelId`
4. Restartuj bota

**Kako funkcioniše:**

- Korisnik ulazi u trigger kanal → Bot kreira novi voice kanal nazvan "username's voice"
- Vlasnik dobija control panel sa 10 dugmića:
  - 🔒 **Lock**: Zaključaj kanal
  - 🔓 **Unlock**: Otključaj kanal
  - 👁️ **Hide**: Sakrij kanal
  - 👀 **Reveal**: Prikaži kanal
  - 👑 **Transfer**: Transferuj vlasništvo
  - ✏️ **Rename**: Preimenuj kanal
  - 👥 **Limit**: Postavi user limit
  - ✅ **Permit**: Dozvoli korisnika
  - ❌ **Reject**: Blokiraj korisnika
  - 🗑️ **Delete**: Obriši kanal
- Kada svi napuste kanal → Automatski se briše

**Data storage**: `data/tempchannels.json`

---

### 2️⃣ Adrenalin Support Sistem

**Opis**: Automatski dodeljuje ulogu korisnicima koji imaju "/adrenalin" u custom statusu.

**Setup:**

1. Kreiraj ulogu "Supporter" (ili kako god želiš)
2. Kopiraj ID uloge
3. Dodaj ID u `config.json` pod `roles.supporterId`
4. Kreiraj kanal za notifikacije (npr. "#support-log")
5. Kopiraj ID kanala
6. Dodaj ID u `config.json` pod `channels.supportChannelId`
7. Restartuj bota

**Kako funkcioniše:**

- Korisnik doda "/adrenalin" u custom status → Bot automatski dodeljuje Supporter ulogu
- Bot šalje embed notifikaciju u support kanal
- Korisnik ukloni status → Bot automatski uklanja ulogu

**Data storage**: In-memory (ne koristi persistent storage)

---

### 3️⃣ Whitelist Sistem

**Opis**: Kontrola pristupa moderation i security komandama.

**Komande:**
```
/whitelist add user @korisnik
/whitelist add role @uloga
/whitelist remove user @korisnik
/whitelist remove role @uloga
/whitelist list
```

**Automatski whitelistovani:**
- Server administrator (ADMINISTRATOR permission)
- Server owner

**Data storage**: `data/whitelist.json`

---

## 📁 Folder Struktura

```
discord-bot/
├── bot.js                 # Main bot file
├── config.json            # Konfiguracija
├── package.json           # Dependencies
│
├── commands/              # Sve komande
│   ├── utility/           # 8 utility komandi
│   ├── general/           # 15 general komandi
│   ├── fun/               # 10 fun komandi
│   ├── moderation/        # 12 moderation komandi
│   ├── tickets/           # 9 tickets komandi
│   └── security/          # 4 security komande
│
├── events/                # Event handlers
│   ├── ready.js           # Bot startup
│   ├── interactionCreate.js  # Slash commands & buttons
│   ├── messageCreate.js   # Prefix commands
│   ├── messageDelete.js   # Snipe tracking
│   ├── messageUpdate.js   # Edit tracking
│   ├── messageReactionAdd.js # Starboard & autoreact
│   ├── presenceUpdate.js  # Adrenalin Support
│   └── voiceStateUpdate.js # TempVoice
│
├── handlers/              # Button interaction handlers
│   ├── ticketHandler.js   # Ticket kreiranje
│   ├── giveawayHandler.js # Giveaway ulazak
│   ├── suggestionHandler.js # Voting sistem
│   ├── marriageHandler.js # Marriage accept/decline
│   ├── tictactoeHandler.js # Tic Tac Toe game
│   ├── connectfourHandler.js # Connect Four game
│   ├── hangmanHandler.js  # Hangman game
│   └── 2048Handler.js     # 2048 game
│
├── systems/               # Specijalizovani sistemi
│   ├── tempVoice.js       # TempVoice sistem
│   └── adrenalinSupport.js # Adrenalin Support sistem
│
├── utils/                 # Utility functions
│   ├── embedBuilder.js    # Embed kreiranje
│   ├── dataManager.js     # JSON file operations
│   ├── logger.js          # Console logging
│   └── whitelist.js       # Whitelist sistem
│
└── data/                  # Data storage (JSON files)
    ├── whitelist.json
    ├── tempchannels.json
    ├── marriages.json
    ├── warnings.json
    ├── tickets.json
    ├── giveaways.json
    ├── suggestions.json
    └── ... (ostali data fajlovi)
```

---

## 🔧 Troubleshooting

### Bot se ne pokreće

**Problem**: `Error [TokenInvalid]: An invalid token was provided.`

**Rešenje**: 
- Proveri da li je `token` u `config.json` tačan
- Proveri da nema dodatnih razmaka pre/posle tokena
- Regeneriši token u Discord Developer Portal

---

**Problem**: `DiscordAPIError[0]: 401: Unauthorized`

**Rešenje**:
- Proveri da je `clientId` u `config.json` tačan (Application ID)
- Proveri da bot ima `applications.commands` scope

---

### Slash komande se ne pojavljuju

**Rešenje**:
- Sačekaj 5-10 minuta (Discord cache)
- Kickuj i ponovo dodaj bota sa `applications.commands` scope-om
- Restartuj Discord klijent

---

### Prefix komande ne rade

**Problem**: Bot ne reaguje na `.komanda`

**Rešenje**:
- Proveri da je **MESSAGE CONTENT INTENT** omogućen u Developer Portal
- Proveri da je `prefix` u `config.json` tačan
- Restartuj bota

---

### TempVoice sistem ne radi

**Rešenje**:
- Proveri da je `tempVoiceChannelId` u `config.json` tačan
- Proveri da bot ima permisije: `MANAGE_CHANNELS`, `MOVE_MEMBERS`, `CONNECT`
- Proveri da ID kanala postoji na serveru

---

### Adrenalin Support ne dodeljuje ulogu

**Rešenje**:
- Proveri da je **PRESENCE INTENT** omogućen u Developer Portal
- Proveri da je `supporterId` u `config.json` tačan
- Proveri da bot uloga ima veću poziciju od Supporter uloge
- Proveri da korisnik ima **tačno** "/adrenalin" u custom statusu

---

### Whitelist komande ne rade

**Rešenje**:
- Samo server admini i oni na whitelistu mogu koristiti whitelist komandu
- Proveri `data/whitelist.json` fajl

---

## 📊 Performance Tips

- **Hosting**: Koristi VPS ili cloud hosting za 24/7 uptime (Replit, Railway, AWS)
- **Database**: Za veće servere, razmotri migraciju sa JSON na pravu bazu (PostgreSQL/MongoDB)
- **Rate Limiting**: Discord API ima rate limits - bot ima built-in handling
- **Memory**: Bot koristi in-memory storage za neke featuere - restartuj periodično

---

## 🆘 Podrška

Za pitanja ili probleme:
1. Proveri ovaj SETUP.md dokument
2. Pregledaj kod u `commands/`, `events/`, `systems/` folderima
3. Proveri Discord.js dokumentaciju: https://discord.js.org

---

## 📝 Licenca

Ovaj projekat je kreiran za edukacijske svrhe. Slobodno ga koristi i prilagodi svojim potrebama.

---

**🎉 Srećno sa botom!**
