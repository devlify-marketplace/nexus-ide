/**
 * @nexus/marketplace — AI Marketplace Assistant
 */

export class AiMarketplaceAssistant {
  recommendExtensions(userRole: string, techStack: string[]): string[] {
    if (techStack.includes('TypeScript') || techStack.includes('React')) {
      return ['nexus-react-devtools', 'nexus-ts-linter-pro', 'nexus-tailwind-ai'];
    }
    return ['nexus-git-lens', 'nexus-ai-autodoc'];
  }
}
