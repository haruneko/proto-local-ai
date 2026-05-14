import fs from 'fs';
import path from 'path';
import { InputEvent, CoreResponse } from '../types';

const STM_PATH = path.join(process.cwd(), 'data', 'short_term_memory.json');
const MAX_STM_ITEMS = 10;

export interface ShortTermMemoryEntry {
  type: 'input' | 'output';
  timestamp: string;
  data: InputEvent | CoreResponse;
}

export function getShortTermMemory(): ShortTermMemoryEntry[] {
  if (fs.existsSync(STM_PATH)) {
    try {
      const content = fs.readFileSync(STM_PATH, 'utf-8');
      return JSON.parse(content) as ShortTermMemoryEntry[];
    } catch (e) {
      console.error('Failed to parse STM:', e);
      return [];
    }
  }
  return [];
}

export function addShortTermMemory(entry: ShortTermMemoryEntry): void {
  const current = getShortTermMemory();
  current.push(entry);

  if (current.length > MAX_STM_ITEMS) {
    current.shift(); // Remove oldest
  }

  fs.writeFileSync(STM_PATH, JSON.stringify(current, null, 2), 'utf-8');
}
