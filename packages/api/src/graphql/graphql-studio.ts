/**
 * @nexus/api — GraphQL Studio
 */

export class GraphqlStudio {
  generateSdlSchema(typeName: string, fields: Array<{ name: string; type: string }>): string {
    const fDefs = fields.map(f => `  ${f.name}: ${f.type}`).join('\n');
    return `type ${typeName} {\n${fDefs}\n}`;
  }

  generateQueryBuilder(typeName: string, fields: string[]): string {
    return `query Get${typeName} {\n  get${typeName} {\n    ${fields.join('\n    ')}\n  }\n}`;
  }
}
