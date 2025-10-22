# Discord Bot - Feature-Rich Serbian Bot

## Overview

This is a comprehensive Discord bot built with discord.js v14+ that provides dual command support (slash commands and prefix commands) with all responses in Serbian language. The bot includes multiple specialized systems including TempVoice channels, Adrenalin support tracking, ticketing, moderation tools, fun commands, and utility features.

The project also includes a web interface built with React, Vite, and shadcn/ui components, though the primary focus is the Discord bot functionality.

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
- Commands organized by category folders: `utility/`, `general/`, `fun/`, `moderation/`, `tickets/`, `security/`, `owner/`
- Each command is a self-contained module exporting data and execution functions
- Commands registered in a Collection on bot startup
- Command categories used for help menus and organization

### Event-Driven Architecture

**Core Event Handlers** (in `events/` folder)
- `ready.js` - Bot initialization and status setting
- `interactionCreate.js` - Handles slash commands and button interactions
- `messageCreate.js` - Handles prefix commands
- `presenceUpdate.js` - Monitors user status changes for Adrenalin Support system
- `voiceStateUpdate.js` - Manages TempVoice channel lifecycle

**Event Processing Flow**
- Events are automatically loaded from events folder
- Each event handler receives relevant Discord.js event data
- Errors are caught and logged with custom logger utility
- Ephemeral error messages sent to users when command execution fails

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

### Web Dashboard Architecture (Secondary Component)

**Frontend Stack**
- React 18 with TypeScript
- Vite for build tooling and dev server
- TanStack Query for data fetching
- Wouter for routing
- shadcn/ui component library (Radix UI primitives)
- Tailwind CSS for styling

**Backend API**
- Express.js server (`server/index.ts`)
- Routes defined in `server/routes.ts`
- In-memory storage implementation (`server/storage.ts`)
- Vite dev middleware integration for HMR

**Design System**
- Custom theme based on shadcn/ui "new-york" style
- HSL color system with CSS variables
- Dark mode support via class-based toggling
- Consistent elevation and border styles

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

### Database (Planned/Optional)
- **Drizzle ORM** configured with PostgreSQL dialect
- **@neondatabase/serverless** - Neon database driver
- Database configuration in `drizzle.config.ts`
- Schema defined in `shared/schema.ts` (currently has basic user table)
- Note: Current implementation uses JSON file storage; database integration is configured but not actively used

### UI Component Libraries
- **Radix UI** - Headless component primitives (20+ components)
- **shadcn/ui** - Pre-styled components built on Radix
- **cmdk** - Command palette component
- **Lucide React** - Icon library
- **class-variance-authority** - Component variant management
- **Tailwind CSS** - Utility-first styling

### Utilities
- **fs-extra** - Enhanced file system operations
- **date-fns** - Date manipulation and formatting
- **zod** - Schema validation
- **react-hook-form** with **@hookform/resolvers** - Form handling

### Development Tools
- **TypeScript** - Type safety for web components
- **Vite** - Frontend build tool and dev server
- **tsx** - TypeScript execution for Node.js
- **esbuild** - JavaScript bundler for production
- **Replit plugins** - Development environment enhancements

### Session Management (Web)
- **express-session** - Session middleware
- **connect-pg-simple** - PostgreSQL session store
- Cookie-based authentication with secure settings