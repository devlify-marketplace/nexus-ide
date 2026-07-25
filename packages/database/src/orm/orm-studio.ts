/**
 * @nexus/database — ORM Studio
 */

export class OrmStudio {
  generatePrismaModel(tableName: string, fields: Array<{ name: string; type: string }>): string {
    const fDefs = fields.map(f => `  ${f.name} ${f.type}`).join('\n');
    return `model ${tableName} {\n${fDefs}\n}`;
  }

  generateTypeOrmEntity(tableName: string, fields: Array<{ name: string; type: string }>): string {
    const fDefs = fields.map(f => `  @Column()\n  ${f.name}: ${f.type.toLowerCase()};`).join('\n');
    return `@Entity('${tableName}')\nexport class ${tableName} {\n${fDefs}\n}`;
  }
}
