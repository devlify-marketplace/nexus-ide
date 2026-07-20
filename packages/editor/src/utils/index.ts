/**
 * @nexus/editor — Utilities
 */

import { generateId } from '@nexus/shared';

const EXTENSION_LANG_MAP: Record<string, string> = {
  ts: 'typescript', tsx: 'typescript',
  js: 'javascript', jsx: 'javascript',
  json: 'json', jsonc: 'jsonc',
  html: 'html', css: 'css', scss: 'scss', less: 'less',
  py: 'python', rb: 'ruby', go: 'go', rs: 'rust',
  java: 'java', kt: 'kotlin', swift: 'swift',
  c: 'c', cpp: 'cpp', h: 'cpp', cs: 'csharp',
  sh: 'shellscript', bash: 'shellscript',
  md: 'markdown', yaml: 'yaml', yml: 'yaml',
  toml: 'toml', xml: 'xml', sql: 'sql',
};

export const detectLanguage = (uri: string): string => {
  const ext = uri.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_LANG_MAP[ext] ?? 'plaintext';
};

export const generateTabId = (): string => generateId('tab');
export const generateGroupId = (): string => generateId('group');

export function debounce<T extends (...args: any[]) => void>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: any = null;
  return (...args: Parameters<T>) => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => fn(...args), delay);
  };
}
