/**
 * @nexus/plugins — Plugin Validator
 *
 * Validates plugin manifests against the required schema.
 * Runs before installation and activation.
 */

import type { IPluginManifest } from '../models/plugin-manifest';

export interface IValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const SEMVER_RE = /^\d+\.\d+\.\d+(-[a-z0-9.-]+)?(\+[a-z0-9.-]+)?$/i;
const ID_RE = /^[a-z0-9][a-z0-9._-]{1,127}$/i;

export class ManifestValidator {
  /**
   * Validates a plugin manifest and returns a structured result.
   */
  validate(manifest: unknown): IValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!manifest || typeof manifest !== 'object') {
      return { valid: false, errors: ['Manifest must be a non-null object'], warnings: [] };
    }

    const m = manifest as Partial<IPluginManifest>;

    // ── Required fields ──────────────────────────────────────────────────────
    if (!m.id || typeof m.id !== 'string') {
      errors.push('`id` is required and must be a string');
    } else if (!ID_RE.test(m.id)) {
      errors.push('`id` must be alphanumeric with dots, dashes, or underscores (max 128 chars)');
    }

    if (!m.name || typeof m.name !== 'string') {
      errors.push('`name` is required and must be a string');
    } else if (m.name.length > 128) {
      errors.push('`name` must be <= 128 characters');
    }

    if (!m.version || typeof m.version !== 'string') {
      errors.push('`version` is required and must be a string');
    } else if (!SEMVER_RE.test(m.version)) {
      errors.push('`version` must follow SemVer (e.g. 1.0.0)');
    }

    if (!m.description || typeof m.description !== 'string') {
      errors.push('`description` is required and must be a string');
    } else if (m.description.length > 512) {
      errors.push('`description` must be <= 512 characters');
    }

    if (!m.author || typeof m.author !== 'string') {
      errors.push('`author` is required');
    }

    if (!m.license || typeof m.license !== 'string') {
      errors.push('`license` is required (SPDX identifier, e.g. MIT)');
    }

    if (!m.nexusVersion || typeof m.nexusVersion !== 'string') {
      errors.push('`nexusVersion` is required (SemVer range, e.g. >=1.0.0)');
    }

    if (!m.main || typeof m.main !== 'string') {
      errors.push('`main` entry point is required');
    }

    if (!m.processTarget || !['main', 'renderer', 'both'].includes(m.processTarget)) {
      errors.push('`processTarget` must be one of "main", "renderer", "both"');
    }

    if (!m.categories || !Array.isArray(m.categories) || m.categories.length === 0) {
      errors.push('`categories` must be a non-empty array');
    }

    // ── Warnings ─────────────────────────────────────────────────────────────
    if (!m.homepage) {
      warnings.push('`homepage` is recommended for marketplace listing');
    }
    if (!m.repository) {
      warnings.push('`repository` is recommended for source transparency');
    }
    if (!m.icon) {
      warnings.push('`icon` is recommended for marketplace display');
    }
    if (!m.keywords || m.keywords.length === 0) {
      warnings.push('`keywords` improve marketplace discoverability');
    }
    if (!m.activationEvents || m.activationEvents.length === 0) {
      warnings.push('`activationEvents` should be specified to enable lazy loading');
    }
    if (m.permissions && m.permissions.length > 20) {
      warnings.push('Plugin requests many permissions — review may be required');
    }

    return { valid: errors.length === 0, errors, warnings };
  }
}
