/**
 * @nexus/terminal — Environment Service
 *
 * Manages, expands, and masks environment variables across the IDE.
 */

import * as os from 'os';
import { IEnvironment } from '../models';

export class EnvironmentService {
  private _userEnv: IEnvironment = {};
  private _projectEnv: IEnvironment = {};
  
  constructor() {
    this._userEnv = { ...process.env } as IEnvironment;
  }

  /**
   * Get the fully resolved environment
   */
  public getEnvironment(): IEnvironment {
    return { ...this._userEnv, ...this._projectEnv };
  }

  /**
   * Add or update project-specific variables
   */
  public setProjectEnv(env: IEnvironment): void {
    this._projectEnv = { ...this._projectEnv, ...env };
  }

  /**
   * Expand variables in a string (e.g. $VAR or %VAR%)
   */
  public expand(value: string): string {
    const env = this.getEnvironment();
    let expanded = value;
    
    // Unix style $VAR or ${VAR}
    expanded = expanded.replace(/\$(\w+)|\$\{([^}]+)\}/g, (_, p1, p2) => {
      const key = p1 || p2;
      return env[key] ?? '';
    });
    
    // Windows style %VAR%
    expanded = expanded.replace(/%([^%]+)%/g, (_, key) => {
      return env[key] ?? '';
    });

    return expanded;
  }

  /**
   * Returns a safely masked copy of the environment (hides potential secrets)
   */
  public getMaskedEnvironment(): IEnvironment {
    const env = this.getEnvironment();
    const masked: IEnvironment = {};
    
    const sensitiveKeys = ['PASSWORD', 'SECRET', 'TOKEN', 'KEY', 'CREDENTIAL'];
    
    for (const [k, v] of Object.entries(env)) {
      if (!v) continue;
      const isSensitive = sensitiveKeys.some(sk => k.toUpperCase().includes(sk));
      masked[k] = isSensitive ? '********' : v;
    }
    
    return masked;
  }
}
