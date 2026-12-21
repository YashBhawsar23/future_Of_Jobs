export interface ProductionAssetViolation {
  file: string;
  rule: string;
  detail: string;
}

export interface ProductionAssetScanResult {
  distDir: string;
  fileCount: number;
  totalBytes: number;
  violations: ProductionAssetViolation[];
}

export function scanProductionAssets(distDir?: string): ProductionAssetScanResult;
