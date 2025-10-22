# Discord Bot Design Guidelines

## Design Approach

**Platform-Specific Design**: This Discord bot operates within Discord's embed and message framework. The design focuses on creating consistent, professional, and visually appealing embeds and interactions that feel native to Discord while maintaining unique brand identity.

## Core Design Elements

### A. Color Palette

**Primary Brand Color**:
- **#2596be** (195 68% 55%) - Main embed color for all standard responses
- Use consistently across all command responses, help menus, and notifications

**Contextual Colors**:
- **Success/Positive**: 120 60% 50% (green) - for confirmations, successful actions
- **Warning**: 38 92% 50% (orange) - for warnings, important notices  
- **Error/Danger**: 0 65% 51% (red) - for errors, bans, kicks, destructive actions
- **Info**: 217 71% 53% (blue) - for informational embeds
- **Fun/Casual**: 291 64% 42% (purple) - for fun commands (hug, kiss, ship, games)

### B. Embed Structure Standards

**Title Hierarchy**:
- **Primary titles**: Bold, 18-20 characters max, action-oriented (Serbian)
- **Field titles**: Sentence case, descriptive
- **Footer text**: Timestamp + requester mention format

**Consistent Elements**:
- **Author field**: User avatar + username for personalized commands
- **Thumbnail**: Server icon, user avatar, or contextual emoji (64x64 equivalent)
- **Footer**: "Zahtevano od {username} • {timestamp}"
- **Description**: 2-3 sentences max, clear and concise Serbian text

**Field Layout**:
- Use inline fields (2-3 columns) for stats, leaderboards, and structured data
- Use full-width fields for detailed information, lists, and descriptions
- Maintain consistent spacing between field groups

### C. Typography & Text Formatting

**Discord Markdown Usage**:
- **Bold (`**text**`)**: Important values, usernames, role names
- **Italic (`*text*`)**: Subtle emphasis, descriptions
- **Code blocks (`` `text` ``)**: IDs, technical values, numbers
- **Code blocks (```text```)**: Multi-line data, lists, configurations

**Serbian Language Standards**:
- Formal but friendly tone
- Use Latin script consistently
- Clear, direct communication
- Error messages should be helpful and guide user to solution

### D. Interactive Components

**Button Layouts**:

**TempVoice Control Panel** (2 rows of 5 buttons):
```
Row 1: 🔒 Zaključaj | 🔓 Otključaj | 🙈 Sakrij | 👁️ Prikaži | 👑 Vlasništvo
Row 2: ✏️ Preimenuj | 🎚️ Limit | ✅ Dozvoli | ❌ Odbij | 🗑️ Obriši
```

**Button Styling**:
- Primary actions: `PRIMARY` style (blurple)
- Positive actions: `SUCCESS` style (green)
- Neutral actions: `SECONDARY` style (gray)
- Destructive actions: `DANGER` style (red)

**Select Menus** (Help Command):
- Category selection with emojis
- Clear option labels in Serbian
- 8-10 categories maximum per menu

### E. Visual Content Integration

**Random GIF/Image Commands** (hug, kiss, ship):
- Curated list of 10-15 safe, appropriate GIFs per command type
- GIF displayed as embed image (full width)
- Accompanying text in description with emojis
- Format: "{User1} je zagrlio/la {User2}! 💝" + random GIF

**Profile/Avatar Commands**:
- Large image display (512x512+)
- Color-coded embed border matching dominant color
- Minimal text, image is the focus

**Statistical Displays**:
- Bar chart emojis for visual representation: `█▓▒░`
- Progress indicators: `▰▰▰▰▱▱▱▱▱▱` (filled/empty)
- Ranking emojis: 🥇 🥈 🥉 for top 3

### F. Command Response Patterns

**Success Pattern**:
- ✅ emoji in title
- Green color (#00ff00 / 120 60% 50%)
- Clear confirmation message
- Relevant action details

**Error Pattern**:
- ❌ emoji in title
- Red color (#ff0000 / 0 65% 51%)
- Specific error explanation in Serbian
- Suggestion for correction when applicable

**Info Pattern**:
- ℹ️ emoji in title
- Brand color (#2596be)
- Structured information in fields
- Clear data hierarchy

**Loading/Processing**:
- ⏳ emoji for actions that take time
- "Obrađujem..." or "Učitavam..." messages
- Edit original message when complete

### G. Category-Specific Design

**Moderation Commands**:
- Red accents for destructive actions (ban, kick)
- Log-style formatting with timestamps
- Clear reason display
- Moderator attribution

**Fun Commands**:
- Purple/pink accents
- Playful emojis throughout
- Random GIFs prominent
- Light-hearted Serbian text

**Utility Commands**:
- Brand color throughout
- Data-focused layouts
- Clean, organized field structure
- Technical but accessible language

**Ticket System**:
- Priority color coding (🔴 High, 🟡 Medium, 🟢 Low)
- Status indicators with emojis
- Clean ticket information layout
- Staff-focused clarity

### H. Help Command UX

**Main Help Embed**:
- Welcome message with bot description
- Category grid (3x3) with emojis
- Select menu for category navigation
- Total command count in footer

**Category View**:
- Category emoji + name as title
- List of commands with brief descriptions (1 line each)
- "Koristi .help <komanda> za detalje" footer
- Back button to main menu

**Individual Command Help**:
- Command syntax with examples
- Parameter explanations
- Permissions required (if any)
- Related commands suggestions

### I. Notification & Alert Design

**Adrenalin Support Notifications**:
- Heart emoji (💝 or ❤️) in message
- Brand color embed
- User and role mentions
- Celebratory tone for gaining role, neutral for losing

**Security Alerts**:
- Red border, warning emoji (⚠️)
- Urgent but professional tone
- Clear threat description
- Action taken + recommended steps

**TempVoice Notifications**:
- Embedded in channel with control panel
- Minimal text, button-focused
- Auto-delete when channel closes

## Quality Standards

- All embeds must have consistent spacing and alignment
- Timestamps in Serbian locale format
- No orphaned text outside embeds (except critical alerts)
- All user-facing text in Serbian, command names in English
- Emoji usage should enhance, not clutter
- Maximum embed length: 2000 characters
- Maximum field count: 25 per embed
- Always include error recovery instructions in error messages