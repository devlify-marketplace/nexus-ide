/**
 * @nexus/database — Database Explorer
 */

export interface DbSchemaNode {
  name: string;
  type: 'database' | 'schema' | 'table' | 'view' | 'function' | 'index';
  children?: DbSchemaNode[];
}

export class DatabaseExplorer {
  getSchemaTree(databaseName: string): DbSchemaNode {
    return {
      name: databaseName,
      type: 'database',
      children: [
        {
          name: 'public',
          type: 'schema',
          children: [
            { name: 'users', type: 'table' },
            { name: 'orders', type: 'table' },
            { name: 'active_users_view', type: 'view' },
          ],
        },
      ],
    };
  }
}
