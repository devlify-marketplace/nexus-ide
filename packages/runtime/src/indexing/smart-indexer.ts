/**
 * @nexus/runtime — Smart Indexing Engine
 */

export interface IndexSymbol {
  name: string;
  kind: 'function' | 'class' | 'interface' | 'variable';
  filePath: string;
  line: number;
}

export class SmartIndexer {
  private _symbols: IndexSymbol[] = [];

  indexFile(filePath: string, fileContent: string): number {
    const functionMatches = fileContent.match(/function\s+(\w+)/g) || [];
    const classMatches = fileContent.match(/class\s+(\w+)/g) || [];

    let count = 0;
    functionMatches.forEach(m => {
      this._symbols.push({ name: m.replace('function ', ''), kind: 'function', filePath, line: 1 });
      count++;
    });
    classMatches.forEach(m => {
      this._symbols.push({ name: m.replace('class ', ''), kind: 'class', filePath, line: 1 });
      count++;
    });
    return count;
  }

  searchSymbols(query: string): IndexSymbol[] {
    const q = query.toLowerCase();
    return this._symbols.filter(s => s.name.toLowerCase().includes(q));
  }
}
