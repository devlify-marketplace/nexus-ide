/**
 * @nexus/gamedev — Game Project Manager
 */

export type GameEngineType = 'UnrealEngine5' | 'Unity' | 'Godot' | 'O3DE' | 'NativeCpp' | 'NativeRust';

export interface GameProject {
  id: string;
  name: string;
  engine: GameEngineType;
  primaryLanguage: string;
}

export class GameProjectService {
  private _projects = new Map<string, GameProject>();

  createProject(name: string, engine: GameEngineType): GameProject {
    const id = `game-${Date.now()}`;
    const langMap: Record<GameEngineType, string> = {
      UnrealEngine5: 'C++',
      Unity: 'C#',
      Godot: 'GDScript/C#',
      O3DE: 'C++',
      NativeCpp: 'C++20',
      NativeRust: 'Rust',
    };

    const proj: GameProject = {
      id,
      name,
      engine,
      primaryLanguage: langMap[engine],
    };
    this._projects.set(id, proj);
    return proj;
  }

  getProject(id: string): GameProject | undefined {
    return this._projects.get(id);
  }
}
