import fs from 'fs';
import path from 'path';
import { processInputs } from '../../src/input/index';

jest.mock('../../src/memory/longTerm', () => ({
  searchLongTermMemory: jest.fn().mockResolvedValue([
    { content: 'context1', score: 0.9 },
    { content: 'context2', score: 0.4 }
  ])
}));

const INPUT_DIR = path.join(process.cwd(), 'data', 'input');

describe('Input Layer', () => {
  beforeEach(() => {
    if (!fs.existsSync(INPUT_DIR)) fs.mkdirSync(INPUT_DIR, { recursive: true });
  });

  afterEach(() => {
    const files = fs.readdirSync(INPUT_DIR);
    for (const file of files) fs.unlinkSync(path.join(INPUT_DIR, file));
  });

  it('should process input files and fetch context', async () => {
    fs.writeFileSync(path.join(INPUT_DIR, 'test.txt'), 'hello world');
    const events = await processInputs();

    expect(events.length).toBe(1);
    expect(events[0].content).toBe('hello world');
    expect(events[0].source).toBe('file:test.txt');
    expect(events[0].context).toEqual(['context1']);
    expect(fs.existsSync(path.join(INPUT_DIR, 'test.txt'))).toBe(false);
  });

  it('should skip hidden files', async () => {
    fs.writeFileSync(path.join(INPUT_DIR, '.hidden'), 'secret');
    const events = await processInputs();
    expect(events.length).toBe(0);
  });
});
