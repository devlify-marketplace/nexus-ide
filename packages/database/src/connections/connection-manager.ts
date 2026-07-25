/**
 * @nexus/database — Connection Manager
 */

export type DbDriver =
  | 'PostgreSQL'
  | 'MySQL'
  | 'MariaDB'
  | 'SQLite'
  | 'SQLServer'
  | 'Oracle'
  | 'MongoDB'
  | 'Redis'
  | 'Cassandra'
  | 'Neo4j'
  | 'ClickHouse'
  | 'Qdrant'
  | 'Milvus';

export interface DbConnectionProfile {
  id: string;
  name: string;
  driver: DbDriver;
  host: string;
  port: number;
  database: string;
  username: string;
  ssl: boolean;
  connected: boolean;
}

export class ConnectionManager {
  private _profiles = new Map<string, DbConnectionProfile>();

  createProfile(profile: Omit<DbConnectionProfile, 'id' | 'connected'>): DbConnectionProfile {
    const id = `conn-${Date.now()}`;
    const full: DbConnectionProfile = { ...profile, id, connected: false };
    this._profiles.set(id, full);
    return full;
  }

  connect(id: string): boolean {
    const prof = this._profiles.get(id);
    if (!prof) return false;
    prof.connected = true;
    return true;
  }

  disconnect(id: string): boolean {
    const prof = this._profiles.get(id);
    if (!prof) return false;
    prof.connected = false;
    return true;
  }

  getProfile(id: string): DbConnectionProfile | undefined {
    return this._profiles.get(id);
  }
}
