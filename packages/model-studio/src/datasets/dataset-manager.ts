/**
 * @nexus/model-studio — Dataset Manager
 */

export interface Dataset {
  id: string;
  name: string;
  rowCount: number;
  format: 'jsonl' | 'parquet' | 'csv';
  sizeBytes: number;
  isValidated: boolean;
}

export class DatasetManager {
  private _datasets = new Map<string, Dataset>();

  createDataset(name: string, format: 'jsonl' | 'parquet' | 'csv', rowCount: number): Dataset {
    const id = `ds-${Date.now()}`;
    const dataset: Dataset = {
      id,
      name,
      rowCount,
      format,
      sizeBytes: rowCount * 128,
      isValidated: true,
    };
    this._datasets.set(id, dataset);
    return dataset;
  }

  getDataset(id: string): Dataset | undefined {
    return this._datasets.get(id);
  }

  listDatasets(): Dataset[] {
    return Array.from(this._datasets.values());
  }
}
