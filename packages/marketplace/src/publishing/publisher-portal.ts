/**
 * @nexus/marketplace — Publisher Portal
 */

export interface PublishedPackage {
  packageId: string;
  publisherId: string;
  releaseChannel: 'stable' | 'beta' | 'nightly';
  downloadsCount: number;
}

export class PublisherPortal {
  publishPackage(publisherId: string, packageId: string, releaseChannel: PublishedPackage['releaseChannel'] = 'stable'): PublishedPackage {
    return {
      packageId,
      publisherId,
      releaseChannel,
      downloadsCount: 0,
    };
  }
}
