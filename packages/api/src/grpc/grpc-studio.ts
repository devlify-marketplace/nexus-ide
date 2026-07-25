/**
 * @nexus/api — gRPC Studio
 */

export class GrpcStudio {
  generateProtoFile(serviceName: string, rpcName: string, reqType: string, respType: string): string {
    return `syntax = "proto3";\n\nservice ${serviceName} {\n  rpc ${rpcName} (${reqType}) returns (${respType});\n}`;
  }
}
