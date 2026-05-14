import fs from 'fs';
import path from 'path';

const WORKING_MEMORY_PATH = path.join(process.cwd(), 'data', 'working_memory.txt');

export function getWorkingMemory(): string {
  if (fs.existsSync(WORKING_MEMORY_PATH)) {
    return fs.readFileSync(WORKING_MEMORY_PATH, 'utf-8');
  }
  return 'No working memory currently.';
}

export function updateWorkingMemory(content: string): void {
  fs.writeFileSync(WORKING_MEMORY_PATH, content, 'utf-8');
}
