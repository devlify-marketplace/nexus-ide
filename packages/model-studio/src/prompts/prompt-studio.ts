/**
 * @nexus/model-studio — Prompt Studio
 */

export interface PromptTemplate {
  id: string;
  title: string;
  template: string;
  version: number;
}

export class PromptStudio {
  private _prompts = new Map<string, PromptTemplate>();

  createPrompt(title: string, templateStr: string): PromptTemplate {
    const id = `prompt-${Date.now()}`;
    const p: PromptTemplate = {
      id,
      title,
      template: templateStr,
      version: 1,
    };
    this._prompts.set(id, p);
    return p;
  }

  renderPrompt(id: string, variables: Record<string, string>): string {
    const p = this._prompts.get(id);
    if (!p) return '';
    let rendered = p.template;
    for (const [key, val] of Object.entries(variables)) {
      rendered = rendered.replace(new RegExp(`{{${key}}}`, 'g'), val);
    }
    return rendered;
  }
}
