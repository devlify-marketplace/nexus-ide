/**
 * @nexus/database — Phase 18 Integration Tests
 */

import {
  ConnectionManager,
  DatabaseExplorer,
  SqlService,
  SchemaDesigner,
  AiDatabaseService,
  MigrationManager,
  QueryProfiler,
  OrmStudio,
  VectorDatabaseStudio,
  BackupService,
} from '../packages/database/src';

describe('Phase 18: Database Studio & Data Engineering Platform', () => {
  it('should manage connection profiles and toggle connection states', () => {
    const connMgr = new ConnectionManager();
    const prof = connMgr.createProfile({
      name: 'Prod PostgreSQL',
      driver: 'PostgreSQL',
      host: 'db.prod.nexus.dev',
      port: 5432,
      database: 'nexus_main',
      username: 'pgadmin',
      ssl: true,
    });

    expect(prof.id).toBeDefined();
    expect(prof.connected).toBe(false);

    expect(connMgr.connect(prof.id)).toBe(true);
    expect(connMgr.getProfile(prof.id)?.connected).toBe(true);

    expect(connMgr.disconnect(prof.id)).toBe(true);
    expect(connMgr.getProfile(prof.id)?.connected).toBe(false);
  });

  it('should explore database schemas and structure trees', () => {
    const explorer = new DatabaseExplorer();
    const tree = explorer.getSchemaTree('nexus_main');
    expect(tree.name).toBe('nexus_main');
    expect(tree.children?.length).toBeGreaterThan(0);
  });

  it('should execute SQL queries and detect dialect automatically', () => {
    const sqlSvc = new SqlService();
    const res = sqlSvc.executeQuery('SELECT * FROM users WHERE id = $1', [1]);
    expect(res.rowCount).toBe(2);
    expect(res.columns).toContain('username');

    const dialect = sqlSvc.detectDialect('SELECT * FROM users WHERE name ILIKE \'%a%\' RETURNING id;');
    expect(dialect).toBe('PostgreSQL');
  });

  it('should visually design schemas and generate DDL statements', () => {
    const designer = new SchemaDesigner();
    const ddl = designer.generateDdl({
      name: 'products',
      columns: [
        { name: 'id', type: 'SERIAL', primaryKey: true },
        { name: 'title', type: 'VARCHAR(255)', nullable: false },
      ],
    });

    expect(ddl).toContain('CREATE TABLE products');
    expect(ddl).toContain('id SERIAL PRIMARY KEY');
    expect(ddl).toContain('title VARCHAR(255) NOT NULL');
  });

  it('should assist SQL development using AI database assistant', () => {
    const aiDb = new AiDatabaseService();
    const generated = aiDb.generateSql('Get active users from last week');
    expect(generated).toContain('SELECT * FROM users');

    const explanation = aiDb.explainQuery(generated);
    expect(explanation).toContain('users');

    const indexRecs = aiDb.suggestIndexes(generated);
    expect(indexRecs.length).toBeGreaterThan(0);
  });

  it('should manage versioned migrations and forward application', () => {
    const mig = new MigrationManager();
    mig.registerMigration('1.0.0', 'init_schema', 'CREATE TABLE test (id INT);', 'DROP TABLE test;');
    expect(mig.getMigrations().length).toBe(1);

    const applied = mig.applyMigrations();
    expect(applied).toBe(1);
    expect(mig.getMigrations()[0].applied).toBe(true);
  });

  it('should profile query performance and analyze execution plans', () => {
    const profiler = new QueryProfiler();
    const plan = profiler.profile('SELECT * FROM users WHERE id = 10;');
    expect(plan.executionTimeMs).toBeGreaterThan(0);
    expect(plan.usesIndexScan).toBe(true);
  });

  it('should generate ORM models for Prisma and TypeORM', () => {
    const orm = new OrmStudio();
    const prisma = orm.generatePrismaModel('User', [{ name: 'id', type: 'String' }]);
    expect(prisma).toContain('model User');

    const typeOrm = orm.generateTypeOrmEntity('User', [{ name: 'id', type: 'String' }]);
    expect(typeOrm).toContain('@Entity(\'User\')');
  });

  it('should perform vector similarity search on vector databases', () => {
    const vectorStudio = new VectorDatabaseStudio();
    const results = vectorStudio.similaritySearch('knowledge_base', [0.1, 0.2, 0.3], 2);
    expect(results.length).toBe(2);
    expect(results[0].score).toBeGreaterThan(0.9);
  });

  it('should create database backups with size estimation', () => {
    const backupSvc = new BackupService();
    const bak = backupSvc.createBackup('nexus_main', 'full');
    expect(bak.backupId).toBeDefined();
    expect(bak.sizeBytes).toBeGreaterThan(0);
  });
});
