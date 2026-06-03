import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ComponentType, Guild } from 'discord.js';
import { guildManager } from '../utils/guildManager';

const OWNER_ID = '1112038418629808148';

export const data = new SlashCommandBuilder()
  .setName('gestion-serveurs')
  .setDescription('Gérer les serveurs autorisés à utiliser le bot (Réservé au propriétaire)');

export async function execute(interaction: any) {
  console.log(`🎯 [Command] Exécution de la commande /gestion-serveurs par ${interaction.user.id}`);

  if (interaction.user.id !== OWNER_ID) {
    console.log(`🚫 [Command] Utilisateur non autorisé: ${interaction.user.id}`);
    await interaction.reply({
      content: '❌ Cette commande est réservée au propriétaire du bot.',
      ephemeral: true
    });
    return;
  }

  console.log(`✅ [Command] Utilisateur autorisé: ${interaction.user.id}`);
  await interaction.deferReply({ ephemeral: true });

  const mainEmbed = createMainEmbed(interaction.client);
  const mainRow = createMainButtons();

  await interaction.editReply({
    embeds: [mainEmbed],
    components: [mainRow]
  });

  console.log('✅ [Command] Panel principal envoyé avec succès');
}

function createMainEmbed(client: any): EmbedBuilder {
  const guilds = client.guilds.cache;
  const totalGuilds = guilds.size;
  const authorizedGuilds = guildManager.getAuthorizedGuildsCount();
  const unauthorizedGuilds = totalGuilds - authorizedGuilds;
  const totalMembers = guilds.reduce((acc: number, guild: Guild) => acc + guild.memberCount, 0);

  console.log(`📊 [Embed] Statistiques - Total: ${totalGuilds}, Autorisés: ${authorizedGuilds}, Non autorisés: ${unauthorizedGuilds}, Membres: ${totalMembers}`);

  return new EmbedBuilder()
    .setColor('#0099ff')
    .setTitle('🔧 Panel de Gestion des Serveurs')
    .setDescription('Bienvenue dans le panel de gestion des serveurs autorisés à utiliser ce bot.')
    .addFields(
      { name: '📊 Statistiques', value: `**Total serveurs:** ${totalGuilds}\n**Autorisés:** ${authorizedGuilds}\n**Non autorisés:** ${unauthorizedGuilds}\n**Total membres:** ${totalMembers}`, inline: false },
      { name: '🎯 Actions disponibles', value: 'Utilisez les boutons ci-dessous pour gérer les serveurs.', inline: false }
    )
    .setTimestamp()
    .setFooter({ text: 'Système de gestion - Discord.js v14' });
}

function createMainButtons(): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('view_servers')
        .setLabel('📋 Voir les serveurs')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('authorize_server')
        .setLabel('✅ Autoriser un serveur')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('deauthorize_server')
        .setLabel('❌ Désautoriser un serveur')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('leave_server')
        .setLabel('🚪 Quitter un serveur')
        .setStyle(ButtonStyle.Danger)
    );
}

export async function handleButtonInteraction(interaction: any) {
  const customId = interaction.customId;
  console.log(`🔘 [Button] Interaction avec le bouton: ${customId} par ${interaction.user.id}`);

  if (interaction.user.id !== OWNER_ID) {
    await interaction.reply({
      content: '❌ Cette action est réservée au propriétaire du bot.',
      ephemeral: true
    });
    return;
  }

  switch (customId) {
    case 'view_servers':
      await handleViewServers(interaction);
      break;
    case 'authorize_server':
      await handleAuthorizeServer(interaction);
      break;
    case 'deauthorize_server':
      await handleDeauthorizeServer(interaction);
      break;
    case 'leave_server':
      await handleLeaveServer(interaction);
      break;
    case 'search_server':
      await handleSearchServer(interaction);
      break;
    case 'back_to_main':
      await handleBackToMain(interaction);
      break;
    default:
      console.log(`⚠️ [Button] Bouton inconnu: ${customId}`);
  }
}

async function handleViewServers(interaction: any) {
  console.log('📋 [ViewServers] Affichage de la liste des serveurs');
  const guilds = interaction.client.guilds.cache;
  const authorizedGuilds = guildManager.getAuthorizedGuilds();

  let description = '';
  let index = 1;

  guilds.forEach((guild: Guild) => {
    const isAuthorized = authorizedGuilds.includes(guild.id);
    const status = isAuthorized ? '✅ Autorisé' : '❌ Non autorisé';
    description += `**${index}. ${guild.name}**\n`;
    description += `🆔 ID: \`${guild.id}\`\n`;
    description += `👥 Membres: ${guild.memberCount}\n`;
    description += `📊 Statut: ${status}\n\n`;
    index++;
  });

  const embed = new EmbedBuilder()
    .setColor('#0099ff')
    .setTitle('📋 Liste des Serveurs')
    .setDescription(description || 'Aucun serveur trouvé.')
    .setTimestamp()
    .setFooter({ text: `Total: ${guilds.size} serveurs` });

  const row = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('back_to_main')
        .setLabel('⬅️ Retour')
        .setStyle(ButtonStyle.Secondary)
    );

  await interaction.update({ embeds: [embed], components: [row] });
  console.log('✅ [ViewServers] Liste des serveurs affichée');
}

async function handleAuthorizeServer(interaction: any) {
  console.log('✅ [AuthorizeServer] Préparation de l\'autorisation d\'un serveur');
  const guilds = interaction.client.guilds.cache;
  const authorizedGuilds = guildManager.getAuthorizedGuilds();
  const unauthorizedGuilds = guilds.filter((guild: Guild) => !authorizedGuilds.includes(guild.id));

  if (unauthorizedGuilds.size === 0) {
    await interaction.reply({
      content: '❌ Tous les serveurs sont déjà autorisés.',
      ephemeral: true
    });
    return;
  }

  const options = unauthorizedGuilds.map((guild: Guild) => ({
    label: guild.name.length > 25 ? guild.name.substring(0, 25) : guild.name,
    value: guild.id,
    description: `ID: ${guild.id} | Membres: ${guild.memberCount}`
  }));

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('select_authorize')
    .setPlaceholder('Sélectionnez un serveur à autoriser')
    .addOptions(options);

  const row = new ActionRowBuilder<StringSelectMenuBuilder>()
    .addComponents(selectMenu);

  const embed = new EmbedBuilder()
    .setColor('#00ff00')
    .setTitle('✅ Autoriser un Serveur')
    .setDescription('Sélectionnez un serveur dans le menu ci-dessous pour l\'autoriser.')
    .setTimestamp();

  await interaction.update({ embeds: [embed], components: [row] });
  console.log('✅ [AuthorizeServer] Menu de sélection affiché');
}

async function handleDeauthorizeServer(interaction: any) {
  console.log('❌ [DeauthorizeServer] Préparation de la désautorisation d\'un serveur');
  const authorizedGuilds = guildManager.getAuthorizedGuilds();

  if (authorizedGuilds.length === 0) {
    await interaction.reply({
      content: '❌ Aucun serveur autorisé à désautoriser.',
      ephemeral: true
    });
    return;
  }

  const guilds = interaction.client.guilds.cache;
  const options: any[] = [];

  authorizedGuilds.forEach(guildId => {
    const guild = guilds.get(guildId);
    if (guild) {
      options.push({
        label: guild.name.length > 25 ? guild.name.substring(0, 25) : guild.name,
        value: guild.id,
        description: `ID: ${guild.id} | Membres: ${guild.memberCount}`
      });
    }
  });

  if (options.length === 0) {
    await interaction.reply({
      content: '❌ Aucun serveur trouvé dans la liste des autorisés.',
      ephemeral: true
    });
    return;
  }

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('select_deauthorize')
    .setPlaceholder('Sélectionnez un serveur à désautoriser')
    .addOptions(options);

  const row = new ActionRowBuilder<StringSelectMenuBuilder>()
    .addComponents(selectMenu);

  const embed = new EmbedBuilder()
    .setColor('#ff0000')
    .setTitle('❌ Désautoriser un Serveur')
    .setDescription('Sélectionnez un serveur dans le menu ci-dessous pour le désautoriser.')
    .setTimestamp();

  await interaction.update({ embeds: [embed], components: [row] });
  console.log('✅ [DeauthorizeServer] Menu de sélection affiché');
}

async function handleLeaveServer(interaction: any) {
  console.log('🚪 [LeaveServer] Préparation pour quitter un serveur');
  const guilds = interaction.client.guilds.cache;

  const options = guilds.map((guild: Guild) => ({
    label: guild.name.length > 25 ? guild.name.substring(0, 25) : guild.name,
    value: guild.id,
    description: `ID: ${guild.id} | Membres: ${guild.memberCount}`
  }));

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('select_leave')
    .setPlaceholder('Sélectionnez un serveur à quitter')
    .addOptions(options);

  const row = new ActionRowBuilder<StringSelectMenuBuilder>()
    .addComponents(selectMenu);

  const embed = new EmbedBuilder()
    .setColor('#ff6600')
    .setTitle('🚪 Quitter un Serveur')
    .setDescription('⚠️ **Attention:** Cette action est irréversible.\n\nSélectionnez un serveur dans le menu ci-dessous pour le quitter.')
    .setTimestamp();

  await interaction.update({ embeds: [embed], components: [row] });
  console.log('✅ [LeaveServer] Menu de sélection affiché');
}

async function handleSearchServer(interaction: any) {
  console.log('🔍 [SearchServer] Recherche d\'un serveur');
  await interaction.reply({
    content: '🔍 Veuillez entrer l\'ID du serveur que vous recherchez.',
    ephemeral: true
  });
}

async function handleBackToMain(interaction: any) {
  console.log('⬅️ [BackToMain] Retour au panel principal');
  const mainEmbed = createMainEmbed(interaction.client);
  const mainRow = createMainButtons();

  await interaction.update({ embeds: [mainEmbed], components: [mainRow] });
  console.log('✅ [BackToMain] Panel principal restauré');
}

export async function handleSelectMenuInteraction(interaction: any) {
  const customId = interaction.customId;
  console.log(`🎯 [SelectMenu] Interaction avec le menu: ${customId} par ${interaction.user.id}`);

  if (interaction.user.id !== OWNER_ID) {
    await interaction.reply({
      content: '❌ Cette action est réservée au propriétaire du bot.',
      ephemeral: true
    });
    return;
  }

  const selectedValue = interaction.values[0];

  switch (customId) {
    case 'select_authorize':
      await handleSelectAuthorize(interaction, selectedValue);
      break;
    case 'select_deauthorize':
      await handleSelectDeauthorize(interaction, selectedValue);
      break;
    case 'select_leave':
      await handleSelectLeave(interaction, selectedValue);
      break;
    default:
      console.log(`⚠️ [SelectMenu] Menu inconnu: ${customId}`);
  }
}

async function handleSelectAuthorize(interaction: any, guildId: string) {
  console.log(`✅ [SelectAuthorize] Autorisation du serveur ${guildId}`);
  guildManager.authorizeGuild(guildId);

  const guild = interaction.client.guilds.cache.get(guildId);
  const guildName = guild ? guild.name : guildId;

  const embed = new EmbedBuilder()
    .setColor('#00ff00')
    .setTitle('✅ Serveur Autorisé')
    .setDescription(`Le serveur **${guildName}** (\`${guildId}\`) a été autorisé avec succès.`)
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('back_to_main')
        .setLabel('⬅️ Retour')
        .setStyle(ButtonStyle.Secondary)
    );

  await interaction.update({ embeds: [embed], components: [row] });
  console.log(`✅ [SelectAuthorize] Serveur ${guildId} autorisé avec succès`);
}

async function handleSelectDeauthorize(interaction: any, guildId: string) {
  console.log(`❌ [SelectDeauthorize] Désautorisation du serveur ${guildId}`);
  guildManager.deauthorizeGuild(guildId);

  const guild = interaction.client.guilds.cache.get(guildId);
  const guildName = guild ? guild.name : guildId;

  const embed = new EmbedBuilder()
    .setColor('#ff0000')
    .setTitle('❌ Serveur Désautorisé')
    .setDescription(`Le serveur **${guildName}** (\`${guildId}\`) a été désautorisé avec succès.`)
    .setTimestamp();

  const row = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('back_to_main')
        .setLabel('⬅️ Retour')
        .setStyle(ButtonStyle.Secondary)
    );

  await interaction.update({ embeds: [embed], components: [row] });
  console.log(`✅ [SelectDeauthorize] Serveur ${guildId} désautorisé avec succès`);
}

async function handleSelectLeave(interaction: any, guildId: string) {
  console.log(`🚪 [SelectLeave] Préparation pour quitter le serveur ${guildId}`);
  const guild = interaction.client.guilds.cache.get(guildId);
  
  if (!guild) {
    await interaction.reply({
      content: '❌ Serveur introuvable.',
      ephemeral: true
    });
    return;
  }

  try {
    await guild.leave();
    console.log(`🚪 [SelectLeave] Bot a quitté le serveur ${guildId}`);

    const embed = new EmbedBuilder()
      .setColor('#ff6600')
      .setTitle('🚪 Serveur Quitté')
      .setDescription(`Le bot a quitté le serveur **${guild.name}** (\`${guildId}\`) avec succès.`)
      .setTimestamp();

    const row = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('back_to_main')
          .setLabel('⬅️ Retour')
          .setStyle(ButtonStyle.Secondary)
      );

    await interaction.update({ embeds: [embed], components: [row] });
  } catch (error) {
    console.error(`❌ [SelectLeave] Erreur lors du départ du serveur ${guildId}:`, error);
    await interaction.reply({
      content: '❌ Une erreur est survenue lors du départ du serveur.',
      ephemeral: true
    });
  }
}
