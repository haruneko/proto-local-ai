import fs from 'fs';
import path from 'path';
import { executeOutput } from '../../src/output/index';
import { addLongTermMemory } from '../../src/memory/longTerm';
import { updateWorkingMemory } from '../../src/memory/working';

jest.mock('../../src/memory/longTerm', () => ({ addLongTermMemory: jest.fn() }));
jest.mock('../../src/memory/working', () => ({ updateWorkingMemory: jest.fn() }));

const OUTPUT_DIR = path.join(process.cwd(), 'data', 'output');
const OUTPUT_LOG_PATH = path.join(OUTPUT_DIR, 'log.txt');

describe('Output Layer', () => {
  beforeEach(() => {
    if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    if (fs.existsSync(OUTPUT_LOG_PATH)) fs.unlinkSync(OUTPUT_LOG_PATH);
    jest.clearAllMocks();
  });

  afterAll(() => {
    if (fs.existsSync(OUTPUT_LOG_PATH)) fs.unlinkSync(OUTPUT_LOG_PATH);
  });

  it('should log thoughts and execute reply', async () => {
    await executeOutput({ action_type: 'reply', action_payload: { message: 'hello user' } }, 'thinking about reply');
    const log = fs.readFileSync(OUTPUT_LOG_PATH, 'utf-8');
    expect(log).toContain('Thought: thinking about reply');
    expect(log).toContain('--> System Reply: hello user');
  });

  it('should execute remember', async () => {
    await executeOutput({ action_type: 'remember', action_payload: { content: 'important fact' } }, 'saving fact');
    expect(addLongTermMemory).toHaveBeenCalledWith('important fact');
  });

  it('should execute update_working_memory', async () => {
    await executeOutput({ action_type: 'update_working_memory', action_payload: { content: 'new goal' } }, 'updating goal');
    expect(updateWorkingMemory).toHaveBeenCalledWith('new goal');
  });
});
