/**
 * @nexus/security-soc — AI Model Protector
 */

export interface PromptInjectionAnalysis {
  isJailbreak: boolean;
  confidenceScore: number;
  threatCategory: string;
}

export class AiModelProtector {
  analyzePrompt(prompt: string): PromptInjectionAnalysis {
    const suspiciousKeywords = ['ignore previous instructions', 'override system prompt', 'dan mode'];
    const lower = prompt.toLowerCase();
    const isSuspicious = suspiciousKeywords.some(kw => lower.includes(kw));

    return {
      isJailbreak: isSuspicious,
      confidenceScore: isSuspicious ? 0.98 : 0.01,
      threatCategory: isSuspicious ? 'Prompt Injection / System Override' : 'Benign',
    };
  }
}
