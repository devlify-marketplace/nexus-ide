/**
 * @nexus/marketplace — Plugin Installer
 */

export interface InstalledPlugin {
  id: string;
  version: string;
  enabled: boolean;
  installDate: number;
}

export class PluginInstaller {
  private _installed = new Map<string, InstalledPlugin>();

  install(pluginId: string, version: string): InstalledPlugin {
    const inst: InstalledPlugin = {
      id: pluginId,
      version,
      enabled: true,
      installDate: Date.now(),
    };
    this._installed.set(pluginId, inst);
    return inst;
  }

  isInstalled(pluginId: string): boolean {
    return this._installed.has(pluginId);
  }

  uninstall(pluginId: string): boolean {
    return this._installed.delete(pluginId);
  }
}
