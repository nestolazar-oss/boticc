import { SlashCommandBuilder, PermissionFlagsBits, ChannelType } from 'discord.js';
import { successEmbed, errorEmbed } from '../../utils/embedBuilder.js';
import { isWhitelisted } from '../../utils/whitelist.js';

export default {
  data: new SlashCommandBuilder()
    .setName('nuke')
    .setDescription('Briše i rekreira kanal (uklanja sve poruke)')
    .addChannelOption(option =>
      option.setName('kanal')
        .setDescription('Kanal koji želiš nuke-ovati (opciono, default je trenutni)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    if (!await isWhitelisted(interaction.member, interaction.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const channel = interaction.options.getChannel('kanal') || interaction.channel;

    if (channel.type !== ChannelType.GuildText && channel.type !== ChannelType.GuildAnnouncement) {
      const embed = errorEmbed('Greška', 'Samo tekstualni kanali mogu biti nuke-ovani.');
      return await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const position = channel.position;
      const parent = channel.parent;
      const permissions = channel.permissionOverwrites.cache;

      const newChannel = await channel.clone({
        reason: `Kanal nuke-ovan od strane ${interaction.user.tag}`
      });

      await newChannel.setPosition(position);
      if (parent) {
        await newChannel.setParent(parent);
      }

      await channel.delete();

      const embed = successEmbed(
        '💥 Kanal Nuke-ovan',
        `Kanal je uspešno očišćen i rekreiran.`
      );
      await newChannel.send({ embeds: [embed] });

      await interaction.editReply({
        content: `Kanal ${newChannel} je uspešno nuke-ovan.`,
        ephemeral: true
      });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom nuke-ovanja kanala.');
      await interaction.editReply({ embeds: [embed] });
    }
  },

  async executePrefix(message, args) {
    if (!await isWhitelisted(message.member, message.guild)) {
      const embed = errorEmbed('Greška', 'Nemaš dozvolu da koristiš ovu komandu.');
      return await message.reply({ embeds: [embed] });
    }

    let channel = message.channel;

    if (args.length > 0) {
      const channelMatch = args[0].match(/^<#(\d+)>$/);
      if (channelMatch) {
        const channelId = channelMatch[1];
        channel = message.guild.channels.cache.get(channelId);
        if (!channel) {
          const embed = errorEmbed('Greška', 'Kanal nije pronađen.');
          return await message.reply({ embeds: [embed] });
        }
      }
    }

    if (channel.type !== ChannelType.GuildText && channel.type !== ChannelType.GuildAnnouncement) {
      const embed = errorEmbed('Greška', 'Samo tekstualni kanali mogu biti nuke-ovani.');
      return await message.reply({ embeds: [embed] });
    }

    const loadingMsg = await message.reply('💥 Nuke-ujem kanal...');

    try {
      const position = channel.position;
      const parent = channel.parent;

      const newChannel = await channel.clone({
        reason: `Kanal nuke-ovan od strane ${message.author.tag}`
      });

      await newChannel.setPosition(position);
      if (parent) {
        await newChannel.setParent(parent);
      }

      await channel.delete();

      const embed = successEmbed(
        '💥 Kanal Nuke-ovan',
        `Kanal je uspešno očišćen i rekreiran.`
      );
      await newChannel.send({ embeds: [embed] });
    } catch (error) {
      const embed = errorEmbed('Greška', 'Došlo je do greške prilikom nuke-ovanja kanala.');
      await loadingMsg.edit({ content: '', embeds: [embed] });
    }
  }
};
