import fs from 'fs';
import path from 'path';
import { ActionRequest } from '../types';
import { addLongTermMemory } from '../memory/longTerm';
import { updateWorkingMemory } from '../memory/working';

const OUTPUT_LOG_PATH = path.join(process.cwd(), 'data', 'output', 'log.txt');

export async function executeOutput(action: ActionRequest, innerThought: string): Promise<void> {
  const logEntry = `[${new Date().toISOString()}]\nThought: ${innerThought}\nAction: ${JSON.stringify(action)}\n\n`;

  fs.appendFileSync(OUTPUT_LOG_PATH, logEntry, 'utf-8');

  switch (action.action_type) {
    case 'reply':
      const replyMessage = action.action_payload.message || JSON.stringify(action.action_payload);
      fs.appendFileSync(OUTPUT_LOG_PATH, `--> System Reply: ${replyMessage}\n\n`, 'utf-8');
      break;
    case 'remember':
      const memoryContent = action.action_payload.content;
      if (memoryContent) {
        await addLongTermMemory(memoryContent);
      }
      break;
    case 'update_working_memory':
      const newMemory = action.action_payload.content;
      if (newMemory) {
        updateWorkingMemory(newMemory);
      }
      break;
    case 'ignore':
      break;
    default:
      console.warn(`Unknown action type: ${action.action_type}`);
  }
}
