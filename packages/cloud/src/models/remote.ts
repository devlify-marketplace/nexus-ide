/**
 * @nexus/cloud — Remote Development Models
 */

export type RemoteHostType = 'ssh' | 'docker' | 'kubernetes' | 'wsl' | 'vm';

export interface SSHConfig {
  host: string;
  port: number;
  username: string;
  privateKey?: string;
  password?: string;
  passphrase?: string;
}

export interface DockerConfig {
  containerId: string;
  socketPath?: string;
  hostUrl?: string;
}

export interface KubernetesConfig {
  kubeconfigPath?: string;
  namespace: string;
  podName: string;
  containerName?: string;
}

export interface WSLConfig {
  distroName: string;
  executablePath?: string;
}

export interface RemoteHostInfo {
  id: string;
  name: string;
  type: RemoteHostType;
  config: {
    ssh?: SSHConfig;
    docker?: DockerConfig;
    kubernetes?: KubernetesConfig;
    wsl?: WSLConfig;
  };
  status: 'online' | 'offline' | 'error';
  os: 'linux' | 'darwin' | 'win32';
  arch: string;
  nodeVersion?: string;
  rootDir: string;
}
