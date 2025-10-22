const { createEmbed } = require('../utils/embedBuilder');
const { logger } = require('../utils/logger');
const config = require('../config.json');

const usersWithStatus = new Set();

async function checkAdrenalinStatus(oldPresence, newPresence, client) {
  try {
    if (!newPresence || !newPresence.member) return;

    const member = newPresence.member;
    const guild = member.guild;
    
    const supporterRoleId = config.roles.supporterId;
    const supportChannelId = config.channels.adrenalinSupportId;
    
    if (!supporterRoleId || !supportChannelId) return;

    const supporterRole = guild.roles.cache.get(supporterRoleId);
    const supportChannel = guild.channels.cache.get(supportChannelId);
    
    if (!supporterRole || !supportChannel) return;

    const activities = newPresence.activities || [];
    const hasAdrenalinStatus = activities.some(activity => 
      activity.type === 4 && activity.state && activity.state.toLowerCase().includes('/adrenalin')
    );

    const hadAdrenalinStatus = usersWithStatus.has(member.id);
    const hasRole = member.roles.cache.has(supporterRoleId);

    if (hasAdrenalinStatus && !hadAdrenalinStatus) {
      usersWithStatus.add(member.id);
      
      if (!hasRole) {
        await member.roles.add(supporterRole);
        
        const embed = createEmbed('default', {
          description: `${config.emojis.heart} | ${member} je postavio/la naš status i dobio/la ${supporterRole} rolu!`,
          thumbnail: member.user.displayAvatarURL({ dynamic: true })
        });
        
        await supportChannel.send({ embeds: [embed] });
        logger.info(`${member.user.tag} je dobio Supporter rolu kroz Adrenalin Support sistem`);
      }
    }
    
    else if (!hasAdrenalinStatus && hadAdrenalinStatus) {
      usersWithStatus.delete(member.id);
      
      if (hasRole) {
        await member.roles.remove(supporterRole);
        
        const embed = createEmbed('default', {
          description: `${member} je sklonio/la naš status i izgubio/la ${supporterRole} rolu.`,
          thumbnail: member.user.displayAvatarURL({ dynamic: true })
        });
        
        await supportChannel.send({ embeds: [embed] });
        logger.info(`${member.user.tag} je izgubio Supporter rolu kroz Adrenalin Support sistem`);
      }
    }
  } catch (error) {
    logger.error('Greška u Adrenalin Support sistemu:', error);
  }
}

module.exports = {
  checkAdrenalinStatus,
  usersWithStatus
};
