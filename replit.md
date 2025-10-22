# Discord Bot - Feature-Rich Serbian Bot

## Overview

This is a comprehensive, standalone Discord bot built with discord.js v14+ that provides dual command support (slash commands and prefix commands) with all responses in Serbian language. The bot includes 58 commands across 7 categories, 8 event handlers, 8 button interaction handlers, and multiple specialized systems including TempVoice channels, Adrenalin support tracking, ticketing system, moderation tools with whitelist protection, interactive games, and utility features.

This is a Discord bot ONLY - there is no web dashboard or frontend interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Command System Architecture

**Dual Command Support Pattern**
- Commands are structured to support both slash commands (/) and prefix commands (.)
- Each command module exports both `execute()` for slash commands and `executePrefix()` for prefix commands
- Slash commands use Discord.js SlashCommandBuilder for registration
- Prefix commands parse arguments manually from message content
- Default prefix is "." (configurable in config.json)

**Modular Command Organization**
- Commands organized by category folders: `utility/` (8), `general/` (15), `fun/` (10), `moderation/` (12), `tickets/` (9), `security/` (4)
- Each command is a self-contained module exporting data and execution functions
- Commands registered in a Collection on bot startup
- Command categories used for help menus and organization
- Total: 58 commands implemented

### Event-Driven Architecture

**Core Event Handlers** (in `events/` folder)
- `ready.js` - Bot initialization and status setting
- `interactionCreate.js` - Handles slash commands and button interactions (routes to 8 button handlers)
- `messageCreate.js` - Handles prefix commands
- `messageDelete.js` - Tracks deleted messages for snipe command
- `messageUpdate.js` - Tracks edited messages for snipe command
- `messageReactionAdd.js` - Handles starboard and autoreact features
- `presenceUpdate.js` - Monitors user status changes for Adrenalin Support system
- `voiceStateUpdate.js` - Manages TempVoice channel lifecycle

**Button Interaction Handlers** (in `handlers/` folder)
- `ticketHandler.js` - Creates tickets when users click ticket panel button
- `giveawayHandler.js` - Handles giveaway entry button clicks
- `suggestionHandler.js` - Processes upvote/downvote buttons on suggestions
- `marriageHandler.js` - Handles marriage proposal accept/decline buttons
- `tictactoeHandler.js` - Game logic for Tic Tac Toe button grid
- `connectfourHandler.js` - Game logic for Connect Four column buttons
- `hangmanHandler.js` - Letter selection buttons for Hangman game
- `2048Handler.js` - Directional control buttons for 2048 puzzle

**Event Processing Flow**
- Events are automatically loaded from events folder
- Each event handler receives relevant Discord.js event data
- Errors are caught and logged with custom logger utility
- Ephemeral error messages sent to users when command execution fails
- Button interactions routed to specialized handlers based on customId prefix

### Specialized Systems

**TempVoice System** (`systems/tempVoice.js`)
- Creates temporary voice channels when users join a designated trigger channel
- Channels named after user (e.g., "username's voice")
- Provides interactive control panel with 10 buttons for channel management
- Button functions: lock, unlock, hide, reveal, transfer ownership, rename, set user limit, permit user, reject user, delete
- Automatically deletes channels when empty
- Stores channel metadata in `tempchannels.json`

**Adrenalin Support System** (`systems/adrenalinSupport.js`)
- Monitors user custom status/presence for "/adrenalin" text
- Automatically grants Supporter role when status is added
- Sends embed notification to designated support channel
- Removes role when status is removed
- Tracks users with status in memory Set to prevent duplicate processing

**Whitelist System** (`utils/whitelist.js`)
- Permission system for moderation and administrative commands
- Supports both user IDs and role IDs
- Data persisted in `data/whitelist.json`
- Administrators automatically whitelisted
- Commands check whitelist before execution

### Data Persistence

**JSON File Storage Pattern**
- Custom DataManager class (`utils/dataManager.js`) for JSON file operations
- In-memory cache with lazy loading
- Automatic file creation if missing
- Synchronous save after mutations
- Files stored in `data/` directory
- Used for: whitelist, temp channels, backups, and other persistent data

**File Structure**
- Data files: `data/*.json`
- Modular loading via DataManager instances
- Each system manages its own data file

### Interactive Game Systems

**Game State Management**
- All games use Map-based in-memory storage for active games
- Game instances keyed by player IDs or game IDs
- Automatic cleanup after game completion or timeout
- Button-based interactions for all game controls

**Implemented Games**
- **Tic Tac Toe**: 3x3 grid with emoji symbols (❌⭕), win detection
- **Connect Four**: 6x7 grid with colored discs (🔴🟡), gravity simulation
- **Hangman**: Word guessing with letter buttons, Serbian word list
- **Wordle**: 5-letter word guessing with color feedback (🟩🟨⬛)
- **2048**: Puzzle game with directional controls, tile merging logic
- **Rock Paper Scissors**: Simple 1v1 with emoji choices
- **Ship Calculator**: Compatibility percentage generator
- **Marriage System**: Proposal with accept/decline buttons, persistent data storage

### Configuration Management

**Centralized Config** (`config.json`)
- Bot token and client ID
- Command prefix
- Color scheme for embeds (hex values for different contexts)
- Role IDs (supporter role)
- Channel IDs (support channel, tempvoice channel)
- Emoji mappings
- Security thresholds and settings

**Design Guidelines** (`design_guidelines.md`)
- Embed structure standards
- Color palette definitions
- Typography rules for Discord markdown
- Serbian language style guide
- Consistent footer/author field formats

### Embed Builder Pattern

**Unified Embed Creation** (`utils/embedBuilder.js`)
- createEmbed() function with type-based color selection
- Helper functions: successEmbed(), errorEmbed(), warningEmbed()
- Consistent timestamp and footer formatting
- Default color: #2596be (brand color)
- Contextual colors: success (green), error (red), warning (orange), info (blue), fun (purple)

### Logging System

**Custom Logger** (`utils/logger.js`)
- Colored console output (info, success, warn, error levels)
- Serbian locale timestamps
- Consistent formatting across all log entries
- Used throughout bot for operational visibility

## External Dependencies

### Discord Integration
- **discord.js v14+** - Core Discord API library with gateway intents
- **@discordjs/builders** - Command and component builders
- **@discordjs/rest** - REST API client
- Required Intents: Guilds, Messages, MessageContent, Members, Presences, VoiceStates, Reactions, Bans, Emojis, DirectMessages
- Partials enabled for: Message, Channel, Reaction, User, GuildMember

## Project Files

**Entry Point**
- `bot.js` - Main Discord bot initialization and startup

**Command Categories** (58 total)
- `commands/utility/` - Help, ping, autoreact, channelstats, starboard, steal, voice, timediff (8)
- `commands/general/` - Avatar, serverinfo, userinfo, banner, giveaway, invites, leaderboard, messages, profile, rank, reminder, snipe, stats, suggestion, role (15)
- `commands/fun/` - 8ball, 2048, connectfour, hangman, hug, kiss, marriage, rps, ship, tictactoe, wordle (10 + 1 missing)
- `commands/moderation/` - Ban, history, kick, nuke, purge, role, slowmode, tempban, temprole, timeout, warn, warnlist (12)
- `commands/tickets/` - Tadd, tblacklist, tclose, tpanel, tpriority, tremove, trename, tstats, ttransfer (9)
- `commands/security/` - Config, setthreshold, snapshotassets, whitelist (4)

**Event Handlers** (8 total)
- `events/ready.js`, `events/interactionCreate.js`, `events/messageCreate.js`
- `events/messageDelete.js`, `events/messageUpdate.js`, `events/messageReactionAdd.js`
- `events/presenceUpdate.js`, `events/voiceStateUpdate.js`

**Button Handlers** (8 total)
- `handlers/ticketHandler.js`, `handlers/giveawayHandler.js`, `handlers/suggestionHandler.js`
- `handlers/marriageHandler.js`, `handlers/tictactoeHandler.js`, `handlers/connectfourHandler.js`
- `handlers/hangmanHandler.js`, `handlers/2048Handler.js`

**Systems**
- `systems/tempVoice.js` - Temporary voice channel management
- `systems/adrenalinSupport.js` - Auto-role assignment based on status

**Utilities**
- `utils/embedBuilder.js` - Embed creation with color theming
- `utils/dataManager.js` - JSON file operations with caching
- `utils/logger.js` - Colored console logging
- `utils/whitelist.js` - Permission system for mod commands

**Data Storage**
- `data/` - JSON files for persistent storage (whitelist, tickets, marriages, warnings, etc.)
- `config.json` - Bot configuration (token, IDs, colors, emojis)