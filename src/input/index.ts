import fs from 'fs';
import path from 'path';
import { InputEvent } from '../types';
import { searchLongTermMemory } from '../memory/longTerm';

const INPUT_DIR = path.join(process.cwd(), 'data', 'input');

export async function processInputs(): Promise<InputEvent[]> {
  if (!fs.existsSync(INPUT_DIR)) {
    fs.mkdirSync(INPUT_DIR, { recursive: true });
  }

  const files = fs.readdirSync(INPUT_DIR);
  const events: InputEvent[] = [];

  for (const file of files) {
    if (file.startsWith('.')) continue;

    const filePath = path.join(INPUT_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');

    let context: string[] = [];
    try {
      const memories = await searchLongTermMemory(content, 3);
      context = memories.filter(m => (m as any).score > 0.5).map(m => m.content);
    } catch (e) {
      console.warn('Failed to retrieve context:', e);
    }

    events.push({
      id: Date.now().toString() + '-' + Math.random().toString(36).substr(2, 5),
      source: `file:${file}`,
      content: content.trim(),
      timestamp: new Date().toISOString(),
      context
    });

    fs.unlinkSync(filePath);
  }

  return events;
}
