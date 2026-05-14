import { generateResponse, getEmbedding } from '../../src/utils/ollama';

global.fetch = jest.fn();

describe('Ollama Utils', () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  describe('getEmbedding', () => {
    it('should return embedding array', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ embedding: [0.1, 0.2, 0.3] })
      });
      const result = await getEmbedding('test text');
      expect(result).toEqual([0.1, 0.2, 0.3]);
    });

    it('should throw on error', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        statusText: 'Internal Server Error'
      });
      await expect(getEmbedding('test text')).rejects.toThrow('Failed to get embedding: Internal Server Error');
    });
  });

  describe('generateResponse', () => {
    it('should return valid CoreResponse', async () => {
      const mockResponse = {
        inner_thought: "Thinking...",
        action: { action_type: "reply", action_payload: { message: "Hello" } }
      };
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ response: JSON.stringify(mockResponse) })
      });
      const result = await generateResponse('prompt');
      expect(result).toEqual(mockResponse);
    });

    it('should retry on invalid JSON and return fallback if all retries fail', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ response: 'invalid json' })
      });
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const result = await generateResponse('prompt', 3);

      expect(consoleSpy).toHaveBeenCalledTimes(3);
      expect(result.action.action_type).toBe('ignore');

      consoleSpy.mockRestore();
      errorSpy.mockRestore();
    });
  });
});
