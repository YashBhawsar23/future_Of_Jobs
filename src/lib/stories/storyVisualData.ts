import {
  loadPart1Dataset,
  type Part1DatasetKey,
  type Part1DatasetMap,
} from '@/lib/data/client';
import { loadGeoExplorerIndex, type GeoExplorerIndex } from '@/lib/data/stage7aGeoAdapter';
import { loadSectorExplorerIndex, type SectorExplorerIndex } from '@/lib/data/stage7bSectorAdapter';
import type { StoryDatasetKey } from '@/lib/stories/storyTypes';

export interface LoadedStoryDataBundle {
  part1: Partial<Part1DatasetMap>;
  geoIndex?: GeoExplorerIndex;
  sectorIndex?: SectorExplorerIndex;
}

/**
 * Loads ONLY the validated datasets required by the active story.
 * Never preloads individual Part II profile JSON files.
 */
export async function loadStoryDatasets(
  requiredKeys: StoryDatasetKey[],
): Promise<LoadedStoryDataBundle> {
  const bundle: LoadedStoryDataBundle = { part1: {} };
  const tasks: Promise<void>[] = [];

  for (const key of requiredKeys) {
    if (key === 'geoExplorerIndex') {
      tasks.push(
        loadGeoExplorerIndex().then((geo) => {
          bundle.geoIndex = geo;
        }),
      );
    } else if (key === 'sectorExplorerIndex') {
      tasks.push(
        loadSectorExplorerIndex().then((sec) => {
          bundle.sectorIndex = sec;
        }),
      );
    } else {
      const part1Key = key as Part1DatasetKey;
      tasks.push(
        loadPart1Dataset(part1Key).then((data) => {
          (bundle.part1 as Record<string, unknown>)[part1Key] = data;
        }),
      );
    }
  }

  await Promise.all(tasks);
  return bundle;
}
