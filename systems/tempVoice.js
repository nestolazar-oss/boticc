import { ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { createEmbed } from '../utils/embedBuilder.js';
import { logger } from '../utils/logger.js';
import DataManager from '../utils/dataManager.js';
import fs from 'fs-extra';

const configData = await fs.readFile('./config.json', 'utf-8');
const config = JSON.parse(configData);

const tempChannelsData = new DataManager('tempchannels.json');
tempChannelsData.load();

function createControlPanel() {
  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('tempvoice_lock')
        .setEmoji(config.emojis.lock)
        .setLabel('Zaključaj')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('tempvoice_unlock')
        .setEmoji(config.emojis.unlock)
        .setLabel('Otključaj')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('tempvoice_hide')
        .setEmoji(config.emojis.hide)
        .setLabel('Sakrij')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('tempvoice_reveal')
        .setEmoji(config.emojis.reveal)
        .setLabel('Prikaži')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('tempvoice_owner')
        .setEmoji(config.emojis.owner)
        .setLabel('Vlasništvo')
        .setStyle(ButtonStyle.Primary)
    );

  const row2 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('tempvoice_rename')
        .setEmoji(config.emojis.rename)
        .setLabel('Preimenuj')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('tempvoice_limit')
        .setEmoji(config.emojis.limit)
        .setLabel('Limit')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('tempvoice_accept')
        .setEmoji(config.emojis.accept)
        .setLabel('Dozvoli')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('tempvoice_reject')
        .setEmoji(config.emojis.reject)
        .setLabel('Odbij')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('tempvoice_delete')
        .setEmoji(config.emojis.delete)
        .setLabel('Obriši')
        .setStyle(ButtonStyle.Danger)
    );

  return [row1, row2];
}

export async function handleVoiceStateUpdate(oldState, newState, client) {
  try {
    const tempVoiceId = config.channels.tempVoiceId;
    if (!tempVoiceId) return;

    if (newState.channelId === tempVoiceId && !oldState.channelId) {
      const member = newState.member;
      const guild = newState.guild;
      
      const channel = await guild.channels.create({
        name: `${member.user.username}'s voice`,
        type: ChannelType.GuildVoice,
        parent: newState.channel.parentId,
        permissionOverwrites: [
          {
            id: member.id,
            allow: [
              PermissionFlagsBits.ManageChannels,
              PermissionFlagsBits.Connect,
              PermissionFlagsBits.Speak
            ]
          },
          {
            id: guild.id,
            allow: [PermissionFlagsBits.Connect, PermissionFlagsBits.Speak]
          }
        ]
      });

      await member.voice.setChannel(channel);

      tempChannelsData.set(channel.id, {
        ownerId: member.id,
        createdAt: Date.now()
      });

      const embed = createEmbed('default', {
        title: '🎙️ Kontrolna tabla',
        description: `Dobrodošli u svoj privremeni glasovni kanal!\nKoristi dugmad ispod za upravljanje kanalom.`,
        fields: [
          { name: 'Vlasnik', value: member.toString(), inline: true },
          { name: 'Kanal', value: channel.toString(), inline: true }
        ]
      });

      const components = createControlPanel();
      await channel.send({ embeds: [embed], components });

      logger.info(`Kreiran temp voice kanal: ${channel.name} za ${member.user.tag}`);
    }

    if (oldState.channel && tempChannelsData.has(oldState.channelId)) {
      if (oldState.channel.members.size === 0) {
        await oldState.channel.delete();
        tempChannelsData.delete(oldState.channelId);
        logger.info(`Obrisan prazan temp voice kanal: ${oldState.channel.name}`);
      }
    }
  } catch (error) {
    logger.error('Greška u TempVoice sistemu:', error);
  }
}

export async function handleTempVoiceButton(interaction) {
  try {
    const channelData = tempChannelsData.get(interaction.channelId);
    if (!channelData) {
      return interaction.reply({ 
        content: '❌ Ovaj kanal nije privremeni glasovni kanal.', 
        ephemeral: true 
      });
    }

    const isOwner = interaction.user.id === channelData.ownerId;
    const channel = interaction.channel;

    const action = interaction.customId.replace('tempvoice_', '');

    switch (action) {
      case 'lock':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može zaključati kanal.', ephemeral: true });
        await channel.permissionOverwrites.edit(interaction.guild.id, { Connect: false });
        await interaction.reply({ content: '🔒 Kanal je zaključan!', ephemeral: true });
        break;

      case 'unlock':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može otključati kanal.', ephemeral: true });
        await channel.permissionOverwrites.edit(interaction.guild.id, { Connect: true });
        await interaction.reply({ content: '🔓 Kanal je otključan!', ephemeral: true });
        break;

      case 'hide':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može sakriti kanal.', ephemeral: true });
        await channel.permissionOverwrites.edit(interaction.guild.id, { ViewChannel: false });
        await interaction.reply({ content: '🙈 Kanal je sada sakriven!', ephemeral: true });
        break;

      case 'reveal':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može prikazati kanal.', ephemeral: true });
        await channel.permissionOverwrites.edit(interaction.guild.id, { ViewChannel: true });
        await interaction.reply({ content: '👁️ Kanal je sada vidljiv!', ephemeral: true });
        break;

      case 'owner':
        if (!isOwner) return interaction.reply({ content: '❌ Samo trenutni vlasnik može preneti vlasništvo.', ephemeral: true });
        await interaction.reply({ content: '👑 Označi korisnika koji će postati novi vlasnik: (mention user)', ephemeral: true });
        break;

      case 'rename':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može preimenovati kanal.', ephemeral: true });
        await interaction.reply({ content: '✏️ Napiši novo ime kanala: (Koristi .tempvoice rename <ime>)', ephemeral: true });
        break;

      case 'limit':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može postaviti limit.', ephemeral: true });
        await interaction.reply({ content: '🎚️ Napiši broj korisnika (0 za neograničeno): (Koristi .tempvoice limit <broj>)', ephemeral: true });
        break;

      case 'accept':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može dozvoliti korisnike.', ephemeral: true });
        await interaction.reply({ content: '✅ Označi korisnika koga želiš dozvoliti: (mention user)', ephemeral: true });
        break;

      case 'reject':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može odbiti korisnike.', ephemeral: true });
        await interaction.reply({ content: '❌ Označi korisnika koga želiš odbiti: (mention user)', ephemeral: true });
        break;

      case 'delete':
        if (!isOwner) return interaction.reply({ content: '❌ Samo vlasnik može obrisati kanal.', ephemeral: true });
        await interaction.reply({ content: '🗑️ Kanal će biti obrisan za 5 sekundi...', ephemeral: true });
        setTimeout(async () => {
          await channel.delete();
          tempChannelsData.delete(channel.id);
        }, 5000);
        break;
    }
  } catch (error) {
    logger.error('Greška pri obradi TempVoice dugmeta:', error);
    await interaction.reply({ content: '❌ Došlo je do greške.', ephemeral: true });
  }
}

export { tempChannelsData };
