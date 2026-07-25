/**
 * @nexus/enterprise — Organization Manager
 */

export interface Organization {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  departments: string[];
  projects: string[];
  createdAt: number;
}

export class OrganizationManager {
  private _orgs = new Map<string, Organization>();

  createOrganization(name: string, ownerId: string): Organization {
    const id = `org-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const org: Organization = {
      id,
      name,
      slug,
      ownerId,
      departments: ['Engineering', 'Security', 'DevOps'],
      projects: [],
      createdAt: Date.now(),
    };
    this._orgs.set(id, org);
    return org;
  }

  getOrganization(id: string): Organization | undefined {
    return this._orgs.get(id);
  }

  transferOwnership(orgId: string, newOwnerId: string): boolean {
    const org = this._orgs.get(orgId);
    if (!org) return false;
    org.ownerId = newOwnerId;
    return true;
  }

  addDepartment(orgId: string, department: string): boolean {
    const org = this._orgs.get(orgId);
    if (!org || org.departments.includes(department)) return false;
    org.departments.push(department);
    return true;
  }
}
