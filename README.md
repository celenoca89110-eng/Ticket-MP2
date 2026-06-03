# Bot Discord.js v14 - Gestion des Serveurs

Bot Discord avec TypeScript pour gérer les serveurs autorisés à utiliser le bot.

## Fonctionnalités

- **Commande `/gestion-serveurs`** : Réservée à l'utilisateur `1112038418629808148`
- **Panel de gestion** avec embeds, boutons et menus déroulants
- **Voir tous les serveurs** où le bot est présent
- **Autoriser/Désautoriser** des serveurs via `authorizedGuilds.json`
- **Faire quitter** un serveur au bot
- **Statistiques** en temps réel
- **Protection automatique** : Le bot quitte automatiquement les serveurs non autorisés après 30 secondes

## Structure du projet

```
discordjs-bot/
├── src/
│   ├── commands/
│   │   └── gestionServeurs.ts    # Commande slash /gestion-serveurs
│   ├── utils/
│   │   ├── guildManager.ts       # Gestion du fichier JSON
│   │   └── guildProtection.ts    # Protection automatique
│   └── index.ts                  # Point d'entrée du bot
├── authorizedGuilds.json         # Liste des serveurs autorisés
├── package.json
├── tsconfig.json
└── .env.example
```

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Créer le fichier `.env` à partir de `.env.example` :
```bash
cp .env.example .env
```

3. Ajouter votre token Discord dans le fichier `.env` :
```
DISCORD_TOKEN=votre_token_ici
```

## Utilisation

### Mode développement
```bash
npm run dev
```

### Mode production
```bash
npm run build
npm start
```

## Fichier authorizedGuilds.json

Le fichier `authorizedGuilds.json` contient la liste des serveurs autorisés :

```json
{
  "authorizedGuilds": [
    "123456789",
    "987654321"
  ]
}
```

## Commande /gestion-serveurs

Cette commande est réservée à l'utilisateur avec l'ID `1112038418629808148`.

### Fonctionnalités du panel :

- **📋 Voir les serveurs** : Liste tous les serveurs avec leur statut
- **✅ Autoriser un serveur** : Ajoute un serveur à la liste des autorisés
- **❌ Désautoriser un serveur** : Retire un serveur de la liste
- **🚪 Quitter un serveur** : Fait quitter le bot d'un serveur

## Protection automatique

Lorsque le bot rejoint un serveur non autorisé :
1. Vérifie si l'ID du serveur est dans `authorizedGuilds.json`
2. Si non autorisé :
   - Envoie un message d'avertissement dans le premier salon disponible
   - Quitte automatiquement le serveur après 30 secondes

## Logs

Toutes les actions sont enregistrées dans la console avec des emojis pour faciliter la lecture :
- 🚀 Démarrage
- ✅ Succès
- ❌ Erreur
- ⚠️ Avertissement
- 📊 Statistiques
- 🔍 Recherche/Vérification
- 🎯 Interaction
- 🔘 Bouton
- 🎯 Menu déroulant

## Technologies

- Discord.js v14
- TypeScript
- Node.js

## Note importante

Ce bot n'utilise PAS MongoDB. Toutes les données sont stockées dans le fichier `authorizedGuilds.json`.
