/**
 * @nexus/api — Documentation Generator
 */

export class DocGenerator {
  generateOpenApiSpec(title: string, version: string): string {
    return JSON.stringify({
      openapi: '3.1.0',
      info: { title, version },
      paths: {},
    }, null, 2);
  }
}
