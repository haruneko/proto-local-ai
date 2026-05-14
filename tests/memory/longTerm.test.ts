import fs from 'fs';
import path from 'path';
import { addLongTermMemory, searchLongTermMemory, closeDB, initDB } from '../../src/memory/longTerm';

jest.mock('../../src/utils/ollama', () => ({
  getEmbedding: jest.fn().mockImplementation(async (text: string) => {
    if (text === 'hello') return [1, 0, 0];
    if (text === 'world') return [0, 1, 0];
    return [0.5, 0.5, 0];
  })
}));

const DB_PATH = path.join(process.cwd(), 'data', 'long_term_memory.db');

describe('Long-Term Memory', () => {
  beforeEach(() => {
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
    initDB();
  });

  afterEach(() => {
    closeDB();
    if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
  });

  it('should add memory and search based on cosine similarity', async () => {
    await addLongTermMemory('hello');
    await addLongTermMemory('world');

    const results = await searchLongTermMemory('hello');
    expect(results.length).toBe(2);
    expect(results[0].content).toBe('hello');
    expect(results[1].content).toBe('world');
  });
});
