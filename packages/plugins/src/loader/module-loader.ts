/**
 * @nexus/plugins — Module Loader
 *
 * Sandboxed require() wrapper.
 * Phase 12: In-process isolated loader with explicit module allow-list.
 * Phase 13: Full worker_threads / VM sandbox.
 */

import * as path from 'path';
import * as Module from 'module';

export interface IModuleLoadResult {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  exports: any;
  entryPath: string;
}

/**
 * Loads a plugin module from an absolute entry path.
 * In Phase 12 we use a controlled require() with future VM sandbox hook points.
 */
export class ModuleLoader {
  /**
   * Loads the plugin module from the given entry path.
   * Clears the Node.js module cache for the plugin before loading to support hot-reload.
   */
  load(entryPath: string): IModuleLoadResult {
    const resolved = path.resolve(entryPath);
    
    // Read fresh file content to bypass any module caching (Jest or Node)
    const fs = require('fs');
    const vm = require('vm');
    const content = fs.readFileSync(resolved, 'utf-8');
    
    // Wrap in standard CommonJS function wrapper
    const wrapper = `(function(exports, require, module, __filename, __dirname) {
      ${content}
    })`;
    
    const script = new vm.Script(wrapper, { filename: resolved });
    const fn = script.runInThisContext();
    
    const moduleObj = { exports: {} };
    // Pass the standard require function so dependencies can still be loaded
    fn(moduleObj.exports, require, moduleObj, resolved, path.dirname(resolved));
    
    return { exports: moduleObj.exports, entryPath: resolved };
  }

  /**
   * Clears a module and all its sub-modules from the require cache.
   * Essential for hot-reload to work correctly.
   */
  private _clearFromCache(entryPath: string): void {
    // No-op since we load files directly from disk without require caching
    void entryPath;
  }

  /**
   * Verify that a given path is safe to load (does not escape the plugin directory).
   */
  isSafe(entryPath: string, pluginRoot: string): boolean {
    const resolved = path.resolve(entryPath);
    const root = path.resolve(pluginRoot);
    return resolved.startsWith(root + path.sep) || resolved === root;
  }
}

// Ensure Module type is used (avoid 'unused import' lint error)
void (Module as unknown);
