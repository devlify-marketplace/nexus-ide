/**
 * @nexus/plugins — Plugin Installer
 *
 * Handles installing plugins from .nexusx packages or from the marketplace.
 * Validates the manifest, verifies the signature, extracts the archive,
 * and registers the plugin in the registry.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { EventEmitter } from 'events';
import type { IPluginManifest } from '../models/plugin-manifest';
import { PluginRegistry } from '../registry/plugin-registry';
import { ManifestValidator } from '../validator/manifest-validator';
import { SignatureVerifier } from './signature-verifier';

export interface IInstallOptions {
  /** Skip signature verification (dev mode only). */
  skipSignatureCheck?: boolean;
  /** Force reinstall even if already installed. */
  force?: boolean;
}

export interface IInstallResult {
  success: boolean;
  manifest?: IPluginManifest;
  installPath?: string;
  error?: string;
  warnings?: string[];
}

export type InstallerEvents = {
  'install:started':   { source: string };
  'install:completed': IInstallResult;
  'install:failed':    { source: string; error: string };
  'uninstall:started': { id: string };
  'uninstall:done':    { id: string };
};

export class PluginInstaller extends EventEmitter {
  private readonly _registry: PluginRegistry;
  private readonly _validator: ManifestValidator;
  private readonly _verifier: SignatureVerifier;
  private readonly _installRoot: string;

  constructor(registry: PluginRegistry, installRoot: string) {
    super();
    this._registry = registry;
    this._validator = new ManifestValidator();
    this._verifier = new SignatureVerifier();
    this._installRoot = installRoot;

    if (!fs.existsSync(installRoot)) {
      fs.mkdirSync(installRoot, { recursive: true });
    }
  }

  /**
   * Install a plugin from a manifest object directly (in-memory install, e.g. bundled plugins).
   */
  async installFromManifest(manifest: IPluginManifest, options: IInstallOptions = {}): Promise<IInstallResult> {
    void options;
    const validation = this._validator.validate(manifest);
    if (!validation.valid) {
      const error = `Invalid manifest: ${validation.errors.join('; ')}`;
      this.emit('install:failed', { source: manifest.id, error });
      return { success: false, error, warnings: validation.warnings };
    }

    if (this._registry.has(manifest.id) && !options.force) {
      return { success: false, error: `Plugin '${manifest.id}' is already installed. Use force=true to reinstall.` };
    }

    const installPath = path.join(this._installRoot, manifest.id);
    if (!fs.existsSync(installPath)) {
      fs.mkdirSync(installPath, { recursive: true });
    }

    // Write a manifest file into the install directory
    fs.writeFileSync(
      path.join(installPath, 'plugin.json'),
      JSON.stringify(manifest, null, 2),
      'utf-8',
    );

    this._registry.register(manifest, installPath);
    const result: IInstallResult = {
      success: true, manifest, installPath, warnings: validation.warnings,
    };
    this.emit('install:completed', result);
    return result;
  }

  /**
   * Install a plugin from a .nexusx package file path.
   * Phase 12: Validates the manifest JSON inside the package.
   * Phase 13: Full ZIP extraction + signature chain validation.
   */
  async installFromPackage(packagePath: string, options: IInstallOptions = {}): Promise<IInstallResult> {
    this.emit('install:started', { source: packagePath });

    if (!fs.existsSync(packagePath)) {
      const error = `Package not found: ${packagePath}`;
      this.emit('install:failed', { source: packagePath, error });
      return { success: false, error };
    }

    // For Phase 12, read the package as a JSON manifest (simplified)
    // In production this would be a ZIP extraction
    try {
      const raw = fs.readFileSync(packagePath, 'utf-8');
      const manifest = JSON.parse(raw) as IPluginManifest;

      if (!options.skipSignatureCheck && manifest.signature) {
        const result = this._verifier.verify(packagePath, manifest.signature);
        if (!result.valid) {
          const error = `Signature verification failed: ${result.reason}`;
          this.emit('install:failed', { source: packagePath, error });
          return { success: false, error };
        }
      }

      return this.installFromManifest(manifest, options);
    } catch (err) {
      const error = `Failed to parse package: ${err instanceof Error ? err.message : String(err)}`;
      this.emit('install:failed', { source: packagePath, error });
      return { success: false, error };
    }
  }

  /**
   * Uninstall a plugin — deregister from registry and optionally remove files.
   */
  async uninstall(pluginId: string, deleteFiles = true): Promise<boolean> {
    this.emit('uninstall:started', { id: pluginId });
    const entry = this._registry.get(pluginId);
    if (!entry) return false;

    if (deleteFiles && entry.installPath && fs.existsSync(entry.installPath)) {
      fs.rmSync(entry.installPath, { recursive: true, force: true });
    }

    this._registry.unregister(pluginId);
    this.emit('uninstall:done', { id: pluginId });
    return true;
  }

  /** Generate a unique install token for audit tracing. */
  static generateInstallToken(): string {
    return crypto.randomBytes(16).toString('hex');
  }
}
