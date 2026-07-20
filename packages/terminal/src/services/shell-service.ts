/**
 * @nexus/terminal — Shell Service
 *
 * Detects and configures default shell profiles for Windows, macOS, and Linux.
 */

import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';
import { IShellProfile, Platform } from '../models';

export class ShellService {
  private readonly _platform = os.platform() as Platform;
  private _profiles: IShellProfile[] = [];
  private _defaultProfileId: string = '';

  constructor() {
    this._detectProfiles();
  }

  /**
   * Get all available shell profiles for the current OS.
   */
  public getProfiles(): IShellProfile[] {
    return [...this._profiles];
  }

  /**
   * Get the default shell profile.
   */
  public getDefaultProfile(): IShellProfile {
    return this._profiles.find(p => p.id === this._defaultProfileId) || this._profiles[0]!;
  }

  /**
   * Set the default shell profile by ID.
   */
  public setDefaultProfile(id: string): void {
    if (this._profiles.some(p => p.id === id)) {
      this._defaultProfileId = id;
    }
  }

  /**
   * Get a specific profile by ID.
   */
  public getProfile(id: string): IShellProfile | undefined {
    return this._profiles.find(p => p.id === id);
  }

  private _detectProfiles(): void {
    this._profiles = [];

    if (this._platform === 'win32') {
      this._detectWindowsShells();
    } else if (this._platform === 'darwin') {
      this._detectMacShells();
    } else {
      this._detectLinuxShells();
    }
  }

  private _detectWindowsShells(): void {
    const sysroot = process.env.SystemRoot || 'C:\\Windows';
    
    // PowerShell
    const pwshPath = path.join(sysroot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    if (fs.existsSync(pwshPath)) {
      this._profiles.push({
        id: 'powershell',
        name: 'PowerShell',
        executable: pwshPath,
      });
      this._defaultProfileId = 'powershell';
    }

    // Command Prompt
    const cmdPath = path.join(sysroot, 'System32', 'cmd.exe');
    if (fs.existsSync(cmdPath)) {
      this._profiles.push({
        id: 'cmd',
        name: 'Command Prompt',
        executable: cmdPath,
      });
      if (!this._defaultProfileId) this._defaultProfileId = 'cmd';
    }

    // Git Bash
    const gitBashPath = 'C:\\Program Files\\Git\\bin\\bash.exe';
    if (fs.existsSync(gitBashPath)) {
      this._profiles.push({
        id: 'git-bash',
        name: 'Git Bash',
        executable: gitBashPath,
        args: ['--login', '-i']
      });
    }

    // WSL
    const wslPath = path.join(sysroot, 'System32', 'wsl.exe');
    if (fs.existsSync(wslPath)) {
      this._profiles.push({
        id: 'wsl',
        name: 'WSL',
        executable: wslPath,
      });
    }
  }

  private _detectMacShells(): void {
    const shells = ['/bin/zsh', '/bin/bash', '/opt/homebrew/bin/zsh', '/opt/homebrew/bin/bash', '/opt/homebrew/bin/fish'];
    for (const shell of shells) {
      if (fs.existsSync(shell)) {
        const id = path.basename(shell);
        if (!this._profiles.some(p => p.id === id)) {
          this._profiles.push({
            id,
            name: id.charAt(0).toUpperCase() + id.slice(1),
            executable: shell,
            args: ['-l']
          });
        }
      }
    }
    this._defaultProfileId = this._profiles.find(p => p.id === 'zsh') ? 'zsh' : this._profiles[0]?.id || '';
  }

  private _detectLinuxShells(): void {
    const shells = ['/bin/bash', '/usr/bin/zsh', '/usr/bin/fish', '/bin/dash'];
    for (const shell of shells) {
      if (fs.existsSync(shell)) {
        const id = path.basename(shell);
        if (!this._profiles.some(p => p.id === id)) {
          this._profiles.push({
            id,
            name: id.charAt(0).toUpperCase() + id.slice(1),
            executable: shell,
          });
        }
      }
    }
    
    // Check user's default shell from env
    const userShell = process.env.SHELL;
    if (userShell && fs.existsSync(userShell)) {
      const id = path.basename(userShell);
      if (!this._profiles.some(p => p.id === id)) {
        this._profiles.push({
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          executable: userShell
        });
      }
      this._defaultProfileId = id;
    } else {
      this._defaultProfileId = this._profiles.find(p => p.id === 'bash') ? 'bash' : this._profiles[0]?.id || '';
    }
  }
}
