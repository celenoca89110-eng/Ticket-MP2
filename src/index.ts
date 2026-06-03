import { Client, GatewayIntentBits, Partials, Interaction, Collection } from 'discord.js';
import * as fs from 'fs';
import * as path from 'path';
import { handleGuildJoin } from './utils/guildProtection';
import { handleButtonInteraction, handleSelectMenuInteraction } from './commands/gestionServeurs';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
  partials: [Partials.Channel]
});

const commands = new Collection<string, any>();

console.log('🚀 [Bot] Démarrage du bot Discord.js v14...');

// Charger les commandes
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if ('data' in command && 'execute' in command) {
    commands.set(command.data.name, command);
    console.log(`📂 [Commands] Commande chargée: ${command.data.name}`);
  } else {
    console.log(`⚠️ [Commands] La commande ${file} manque les propriétés "data" ou "execute"`);
  }
}

client.once('ready', async () => {
  console.log(`✅ [Bot] Connecté en tant que ${client.user?.tag}`);
  console.log(`📊 [Bot] Présent dans ${client.guilds.cache.size} serveurs`);
  
  try {
    // Enregistrer les commandes slash
    const commandsData = Array.from(commands.values()).map(cmd => cmd.data.toJSON());
    await client.application?.commands.set(commandsData);
    console.log(`📝 [Bot] ${commandsData.length} commande(s) slash enregistrée(s) avec succès`);
  } catch (error) {
    console.error('❌ [Bot] Erreur lors de l\'enregistrement des commandes:', error);
  }
});

client.on('guildCreate', async (guild) => {
  console.log(`🎉 [Bot] Rejoint un nouveau serveur: ${guild.name} (${guild.id})`);
  await handleGuildJoin(guild, client);
});

client.on('interactionCreate', async (interaction: Interaction) => {
  if (interaction.isChatInputCommand()) {
    console.log(`💬 [Interaction] Commande slash exécutée: /${interaction.commandName} par ${interaction.user.id}`);
    
    const command = commands.get(interaction.commandName);
    if (!command) {
      console.error(`❌ [Interaction] Commande non trouvée: ${interaction.commandName}`);
      return;
    }
    
    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`❌ [Interaction] Erreur lors de l'exécution de la commande ${interaction.commandName}:`, error);
      const errorMessage = '❌ Une erreur est survenue lors de l\'exécution de cette commande.';
      
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: errorMessage, ephemeral: true });
      } else {
        await interaction.reply({ content: errorMessage, ephemeral: true });
      }
    }
  } else if (interaction.isButton()) {
    console.log(`🔘 [Interaction] Bouton cliqué: ${interaction.customId} par ${interaction.user.id}`);
    try {
      await handleButtonInteraction(interaction);
    } catch (error) {
      console.error(`❌ [Interaction] Erreur lors du traitement du bouton ${interaction.customId}:`, error);
    }
  } else if (interaction.isStringSelectMenu()) {
    console.log(`🎯 [Interaction] Menu déroulant utilisé: ${interaction.customId} par ${interaction.user.id}`);
    try {
      await handleSelectMenuInteraction(interaction);
    } catch (error) {
      console.error(`❌ [Interaction] Erreur lors du traitement du menu ${interaction.customId}:`, error);
    }
  }
});

client.on('error', (error) => {
  console.error('❌ [Bot] Erreur du client Discord:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ [Process] Rejection non gérée:', error);
});

const TOKEN = process.env.DISCORD_TOKEN;
if (!TOKEN) {
  console.error('❌ [Bot] Le token Discord n\'est pas défini dans les variables d\'environnement');
  process.exit(1);
}

client.login(TOKEN);
