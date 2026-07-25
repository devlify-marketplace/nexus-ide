/**
 * @nexus/ai-cloud — Model Registry
 */

export interface ModelDescriptor {
  id: string;
  name: string;
  version: string;
  format: 'GGUF' | 'ONNX' | 'PyTorch' | 'Safetensors';
  parameterCount: string;
  localPath?: string;
  remoteUrl?: string;
  isQuantized: boolean;
}

export class ModelRegistry {
  private _models = new Map<string, ModelDescriptor>();

  registerModel(model: ModelDescriptor): void {
    this._models.set(model.id, model);
  }

  getModel(id: string): ModelDescriptor | undefined {
    return this._models.get(id);
  }

  listModels(): ModelDescriptor[] {
    return Array.from(this._models.values());
  }
}
