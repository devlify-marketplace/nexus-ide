/**
 * @nexus/mobile — Mobile Project Manager
 */

export type MobileFramework = 'Android' | 'iOS' | 'Flutter' | 'ReactNative' | 'KotlinMultiplatform';

export interface MobileProject {
  id: string;
  name: string;
  framework: MobileFramework;
  packageName: string;
  targetSdk: string;
}

export class MobileProjectService {
  private _projects = new Map<string, MobileProject>();

  createProject(name: string, framework: MobileFramework, packageName: string): MobileProject {
    const id = `mob-${Date.now()}`;
    const proj: MobileProject = {
      id,
      name,
      framework,
      packageName,
      targetSdk: framework === 'Android' ? 'API 34 (Android 14)' : 'iOS 17.0',
    };
    this._projects.set(id, proj);
    return proj;
  }

  getProject(id: string): MobileProject | undefined {
    return this._projects.get(id);
  }
}
