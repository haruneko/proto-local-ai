import fs from 'fs';
import path from 'path';
import { getShortTermMemory, addShortTermMemory } from '../../src/memory/shortTerm';

const STM_PATH = path.join(process.cwd(), 'data', 'short_term_memory.json');

describe('Short-Term Memory', () => {
  afterEach(() => {
    if (fs.existsSync(STM_PATH)) fs.unlinkSync(STM_PATH);
  });

  it('should return empty array if no memory exists', () => {
    expect(getShortTermMemory()).toEqual([]);
  });

  it('should add and retrieve memory', () => {
    addShortTermMemory({ type: 'input', timestamp: '123', data: { id: '1', source: 'test', content: 'hello', timestamp: '123' } });
    const memory = getShortTermMemory();
    expect(memory.length).toBe(1);
    expect(memory[0].type).toBe('input');
  });

  it('should respect MAX_STM_ITEMS limit (10)', () => {
    for (let i = 0; i < 15; i++) {
      addShortTermMemory({ type: 'input', timestamp: String(i), data: { id: String(i), source: 'test', content: 'hello', timestamp: String(i) } });
    }
    const memory = getShortTermMemory();
    expect(memory.length).toBe(10);
    expect(memory[0].timestamp).toBe('5');
  });
});
