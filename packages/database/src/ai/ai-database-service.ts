/**
 * @nexus/database — AI Database Service
 */

export class AiDatabaseService {
  generateSql(userPrompt: string): string {
    return `SELECT * FROM users WHERE created_at >= NOW() - INTERVAL '7 days';`;
  }

  explainQuery(sql: string): string {
    return `This query retrieves all columns from the 'users' table filtered by accounts created within the last 7 days.`;
  }

  suggestIndexes(sql: string): string[] {
    return ['CREATE INDEX idx_users_created_at ON users(created_at);'];
  }
}
