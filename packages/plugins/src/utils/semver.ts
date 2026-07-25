/**
 * @nexus/plugins — Utilities: SemVer
 */

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([a-z0-9.-]+))?(?:\+[a-z0-9.-]+)?$/i;

export interface IParsedSemver {
  major: number;
  minor: number;
  patch: number;
  prerelease?: string;
}

export function parseSemver(version: string): IParsedSemver | null {
  const m = SEMVER_RE.exec(version.trim());
  if (!m) return null;
  return {
    major: parseInt(m[1], 10),
    minor: parseInt(m[2], 10),
    patch: parseInt(m[3], 10),
    prerelease: m[4],
  };
}

/** Returns 1 if a > b, -1 if a < b, 0 if equal. */
export function compareSemver(a: string, b: string): -1 | 0 | 1 {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;

  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;

  // No prerelease > prerelease
  if (!pa.prerelease && pb.prerelease) return 1;
  if (pa.prerelease && !pb.prerelease) return -1;
  return 0;
}

export function isNewerThan(candidate: string, current: string): boolean {
  return compareSemver(candidate, current) > 0;
}

/** Naive semver range check (supports >=x.y.z, ^x.y.z, ~x.y.z, exact). */
export function satisfiesRange(version: string, range: string): boolean {
  const v = parseSemver(version);
  if (!v) return false;

  // Exact match
  if (!range.startsWith('^') && !range.startsWith('~') && !range.startsWith('>=') && !range.startsWith('>')) {
    const exact = parseSemver(range);
    if (!exact) return false;
    return v.major === exact.major && v.minor === exact.minor && v.patch === exact.patch;
  }

  // >= range
  if (range.startsWith('>=')) {
    const min = parseSemver(range.slice(2).trim());
    if (!min) return false;
    return compareSemver(version, `${min.major}.${min.minor}.${min.patch}`) >= 0;
  }

  // ^ caret range (compatible with same major)
  if (range.startsWith('^')) {
    const min = parseSemver(range.slice(1).trim());
    if (!min) return false;
    return v.major === min.major && compareSemver(version, `${min.major}.${min.minor}.${min.patch}`) >= 0;
  }

  // ~ tilde range (compatible with same minor)
  if (range.startsWith('~')) {
    const min = parseSemver(range.slice(1).trim());
    if (!min) return false;
    return v.major === min.major && v.minor === min.minor && v.patch >= min.patch;
  }

  return false;
}
