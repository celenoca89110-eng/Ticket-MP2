import * as fs from 'fs';
import * as path from 'path';

const AUTHORIZED_GUILDS_FILE = path.join(__dirname, '../../authorizedGuilds.json');

export interface AuthorizedGuildsData {
  authorizedGuilds: string[];
}

export class GuildManager {
  private data: AuthorizedGuildsData;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): AuthorizedGuildsData {
    try {
      const fileContent = fs.readFileSync(AUTHORIZED_GUILDS_FILE, 'utf-8');
      console.log('📂 [GuildManager] Fichier authorizedGuilds.json chargé avec succès');
      return JSON.parse(fileContent);
    } catch (error) {
      console.error('❌ [GuildManager] Erreur lors du chargement du fichier:', error);
      return { authorizedGuilds: [] };
    }
  }

  private saveData(): void {
    try {
      fs.writeFileSync(AUTHORIZED_GUILDS_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
      console.log('💾 [GuildManager] Fichier authorizedGuilds.json sauvegardé avec succès');
    } catch (error) {
      console.error('❌ [GuildManager] Erreur lors de la sauvegarde du fichier:', error);
    }
  }

  public isAuthorized(guildId: string): boolean {
    const isAuth = this.data.authorizedGuilds.includes(guildId);
    console.log(`🔍 [GuildManager] Vérification autorisation serveur ${guildId}: ${isAuth ? '✅ Autorisé' : '❌ Non autorisé'}`);
    return isAuth;
  }

  public authorizeGuild(guildId: string): void {
    if (!this.data.authorizedGuilds.includes(guildId)) {
      this.data.authorizedGuilds.push(guildId);
      this.saveData();
      console.log(`✅ [GuildManager] Serveur ${guildId} autorisé avec succès`);
    } else {
      console.log(`⚠️ [GuildManager] Serveur ${guildId} est déjà autorisé`);
    }
  }

  public deauthorizeGuild(guildId: string): void {
    const index = this.data.authorizedGuilds.indexOf(guildId);
    if (index !== -1) {
      this.data.authorizedGuilds.splice(index, 1);
      this.saveData();
      console.log(`❌ [GuildManager] Serveur ${guildId} désautorisé avec succès`);
    } else {
      console.log(`⚠️ [GuildManager] Serveur ${guildId} n'est pas dans la liste des autorisés`);
    }
  }

  public getAuthorizedGuilds(): string[] {
    console.log(`📋 [GuildManager] Récupération de la liste des serveurs autorisés (${this.data.authorizedGuilds.length} serveurs)`);
    return this.data.authorizedGuilds;
  }

  public getAuthorizedGuildsCount(): number {
    return this.data.authorizedGuilds.length;
  }
}

export const guildManager = new GuildManager();
