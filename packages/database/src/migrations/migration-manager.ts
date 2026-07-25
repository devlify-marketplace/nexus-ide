/**
 * @nexus/database — Migration Manager
 */

export interface MigrationStep {
  version: string;
  name: string;
  upSql: string;
  downSql: string;
  applied: boolean;
}

export class MigrationManager {
  private _migrations: MigrationStep[] = [];

  registerMigration(version: string, name: string, upSql: string, downSql: string): void {
    this._migrations.push({ version, name, upSql, downSql, applied: false });
  }

  applyMigrations(): number {
    let appliedCount = 0;
    for (const m of this._migrations) {
      if (!m.applied) {
        m.applied = true;
        appliedCount++;
      }
    }
    return appliedCount;
  }

  getMigrations(): MigrationStep[] {
    return [...this._migrations];
  }
}
