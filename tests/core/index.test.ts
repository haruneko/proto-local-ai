import { processCoreLoop } from '../../src/core/index';
import * as workingMemory from '../../src/memory/working';
import * as shortTermMemory from '../../src/memory/shortTerm';
import * as ollama from '../../src/utils/ollama';

jest.mock('../../src/memory/working');
jest.mock('../../src/memory/shortTerm');
jest.mock('../../src/utils/ollama');

describe('Core Loop', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (workingMemory.getWorkingMemory as jest.Mock).mockReturnValue('mock working memory');
    (shortTermMemory.getShortTermMemory as jest.Mock).mockReturnValue([]);
  });

  it('should process input and return response', async () => {
    const mockResponse = { inner_thought: 'Need to reply', action: { action_type: 'reply', action_payload: { message: 'hi' } } };
    (ollama.generateResponse as jest.Mock).mockResolvedValue(mockResponse);

    const input = { id: '1', source: 'test', content: 'hello', timestamp: '123', context: [] };
    const response = await processCoreLoop(input);

    expect(response).toEqual(mockResponse);
    expect(ollama.generateResponse).toHaveBeenCalled();
    const prompt = (ollama.generateResponse as jest.Mock).mock.calls[0][0];
    expect(prompt).toContain('mock working memory');
    expect(prompt).toContain('hello');
  });

  it('should process empty input (timer event)', async () => {
    const mockResponse = { inner_thought: 'No input', action: { action_type: 'ignore', action_payload: {} } };
    (ollama.generateResponse as jest.Mock).mockResolvedValue(mockResponse);

    const response = await processCoreLoop(null);

    expect(response).toEqual(mockResponse);
    expect(ollama.generateResponse).toHaveBeenCalled();
    const prompt = (ollama.generateResponse as jest.Mock).mock.calls[0][0];
    expect(prompt).toContain('No new external input');
  });
});
