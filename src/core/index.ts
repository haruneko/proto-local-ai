import { InputEvent, CoreResponse } from '../types';
import { getWorkingMemory } from '../memory/working';
import { getShortTermMemory } from '../memory/shortTerm';
import { generateResponse } from '../utils/ollama';

export async function processCoreLoop(input: InputEvent | null): Promise<CoreResponse> {
  const workingMemory = getWorkingMemory();
  const shortTermMemory = getShortTermMemory();

  let prompt = `You are an autonomous AI buddy. Your goal is to process the input and decide what to do.

[Working Memory (Current State/Goals)]
${workingMemory}

[Short-term Memory (Recent Events)]
${JSON.stringify(shortTermMemory, null, 2)}
`;

  if (input) {
    prompt += `
[New Input]
Source: ${input.source}
Content: ${input.content}
Recalled Context from Long-term Memory: ${JSON.stringify(input.context)}
`;
  } else {
    prompt += `
[Timer Event]
No new external input. Consider doing background tasks like organizing thoughts or updating goals.
`;
  }

  prompt += `
Decide your next action. You MUST output ONLY valid JSON matching the specified schema.
Valid action_type: 'reply', 'remember', 'update_working_memory', 'ignore'.
`;

  const response = await generateResponse(prompt);
  return response;
}
