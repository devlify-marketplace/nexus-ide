/**
 * @nexus/database — Schema Designer
 */

export interface TableColumn {
  name: string;
  type: string;
  primaryKey?: boolean;
  nullable?: boolean;
}

export interface TableDefinition {
  name: string;
  columns: TableColumn[];
}

export class SchemaDesigner {
  generateDdl(table: TableDefinition): string {
    const colSql = table.columns
      .map(c => `${c.name} ${c.type}${c.primaryKey ? ' PRIMARY KEY' : ''}${!c.nullable ? ' NOT NULL' : ''}`)
      .join(', ');
    return `CREATE TABLE ${table.name} (${colSql});`;
  }
}
