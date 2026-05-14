import { CoreResponse } from '../types';

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';
const LLM_MODEL = process.env.LLM_MODEL || 'llama3.1'; // Change to the default 30B class model later
const EMBED_MODEL = process.env.EMBED_MODEL || 'nomic-embed-text';

export async function getEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${OLLAMA_HOST}/api/embeddings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: EMBED_MODEL,
      prompt: text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to get embedding: ${response.statusText}`);
  }

  const data = await response.json();
  return data.embedding;
}

export async function generateResponse(prompt: string, maxRetries = 3): Promise<CoreResponse> {
  const schema = {
    type: 'object',
    properties: {
      inner_thought: { type: 'string' },
      action: {
        type: 'object',
        properties: {
          action_type: { type: 'string', enum: ['reply', 'remember', 'update_working_memory', 'ignore'] },
          action_payload: { type: 'object' }
        },
        required: ['action_type', 'action_payload']
      }
    },
    required: ['inner_thought', 'action']
  };

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${OLLAMA_HOST}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: LLM_MODEL,
          prompt: prompt,
          format: schema,
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama generation failed: ${response.statusText}`);
      }

      const data = await response.json();
      const parsed: CoreResponse = JSON.parse(data.response);

      if (parsed.inner_thought && parsed.action && parsed.action.action_type) {
        return parsed;
      }
      throw new Error('Invalid schema format returned by LLM');
    } catch (e) {
      console.warn(`Attempt ${i + 1} failed:`, e);
      if (i === maxRetries - 1) {
        console.error('Max retries reached. Using fallback event.');
        return {
          inner_thought: "Failed to process the input correctly. Ignoring.",
          action: {
            action_type: "ignore",
            action_payload: {}
          }
        };
      }
    }
  }

  throw new Error("Unreachable");
}
