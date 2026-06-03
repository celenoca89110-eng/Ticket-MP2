import { Guild, Client } from 'discord.js';
import { guildManager } from './guildManager';

export async function handleGuildJoin(guild: Guild, client: Client) {
  console.log(`🚪 [GuildProtection] Bot a rejoint le serveur: ${guild.name} (${guild.id})`);
  
  const isAuthorized = guildManager.isAuthorized(guild.id);
  
  if (!isAuthorized) {
    console.log(`⚠️ [GuildProtection] Serveur ${guild.id} non autorisé - Déclenchement du protocole de protection`);
    
    try {
      // Trouver le premier salon textuel disponible
      const channel = guild.channels.cache
        .filter(ch => ch.isTextBased() && ch.permissionsFor(guild.members.me!).has('SendMessages'))
        .first();
      
      if (channel) {
        await channel.send({
          content: '⚠️ **Ce serveur n\'est pas autorisé à utiliser ce bot.**\n\n' +
                   'Le bot quittera automatiquement ce serveur dans 30 secondes.\n' +
                   'Pour autoriser ce serveur, contactez le propriétaire du bot.'
        });
        console.log(`📨 [GuildProtection] Message d'avertissement envoyé dans le salon ${channel.id}`);
      } else {
        console.log(`⚠️ [GuildProtection] Aucun salon disponible pour envoyer le message d'avertissement`);
      }
      
      // Attendre 30 secondes avant de quitter
      console.log(`⏳ [GuildProtection] Attente de 30 secondes avant de quitter le serveur ${guild.id}`);
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      // Quitter le serveur
      await guild.leave();
      console.log(`🚪 [GuildProtection] Bot a quitté le serveur non autorisé: ${guild.id}`);
      
    } catch (error) {
      console.error(`❌ [GuildProtection] Erreur lors du protocole de protection pour ${guild.id}:`, error);
    }
  } else {
    console.log(`✅ [GuildProtection] Serveur ${guild.id} autorisé - Aucune action requise`);
  }
}
