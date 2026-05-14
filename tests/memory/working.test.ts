import fs from 'fs';
import path from 'path';
import { getWorkingMemory, updateWorkingMemory } from '../../src/memory/working';

const WORKING_MEMORY_PATH = path.join(process.cwd(), 'data', 'working_memory.txt');

describe('Working Memory', () => {
  afterEach(() => {
    if (fs.existsSync(WORKING_MEMORY_PATH)) {
      fs.unlinkSync(WORKING_MEMORY_PATH);
    }
  });

  it('should return default message if no memory exists', () => {
    expect(getWorkingMemory()).toBe('No working memory currently.');
  });

  it('should save and retrieve memory', () => {
    updateWorkingMemory('Current task: testing');
    expect(getWorkingMemory()).toBe('Current task: testing');
  });
});
