/**
 * @nexus/lsp — Semantic Token Service
 *
 * Decodes LSP relative semantic token data and maps to
 * token type + modifier labels for Monaco semantic highlighting.
 */

import type { LspClient } from '../client';
import type { ISemanticToken } from '../models';

// Standard LSP token type names in index order
const TOKEN_TYPES = [
  'namespace', 'type', 'class', 'enum', 'interface', 'struct',
  'typeParameter', 'parameter', 'variable', 'property', 'enumMember',
  'event', 'function', 'method', 'macro', 'keyword', 'modifier',
  'comment', 'string', 'number', 'regexp', 'operator',
];

const TOKEN_MODIFIERS = [
  'declaration', 'definition', 'readonly', 'static', 'deprecated',
  'abstract', 'async', 'modification', 'documentation', 'defaultLibrary',
];

export interface IDecodedToken {
  line: number;
  startChar: number;
  length: number;
  tokenType: string;
  tokenModifiers: string[];
}

export class SemanticTokenService {
  /**
   * Fetch and decode semantic tokens for a document.
   * Returns decoded tokens with human-readable type and modifier names.
   */
  public async getTokens(client: LspClient, uri: string): Promise<IDecodedToken[]> {
    const data = await client.semanticTokensFull(uri);
    return this._decode(data);
  }

  /**
   * Decode LSP delta-encoded token data (5 integers per token):
   * deltaLine, deltaStartChar, length, tokenTypeIndex, tokenModifiersBitset
   */
  private _decode(data: number[]): IDecodedToken[] {
    const result: IDecodedToken[] = [];
    let line = 0;
    let startChar = 0;

    for (let i = 0; i + 4 < data.length; i += 5) {
      const deltaLine = data[i]!;
      const deltaChar = data[i + 1]!;
      const length = data[i + 2]!;
      const typeIndex = data[i + 3]!;
      const modBits = data[i + 4]!;

      if (deltaLine > 0) {
        line += deltaLine;
        startChar = deltaChar;
      } else {
        startChar += deltaChar;
      }

      const tokenType = TOKEN_TYPES[typeIndex] ?? `unknown(${typeIndex})`;
      const tokenModifiers: string[] = [];
      for (let bit = 0; bit < TOKEN_MODIFIERS.length; bit++) {
        if (modBits & (1 << bit)) tokenModifiers.push(TOKEN_MODIFIERS[bit]!);
      }

      result.push({ line, startChar, length, tokenType, tokenModifiers });
    }

    return result;
  }
}
