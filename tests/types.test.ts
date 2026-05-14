import { describe, it, expect } from 'vitest';
import type { InputEvent, ActionRequest, LLMOutput, MemoryEntry } from '../src/types/index.js';

describe('Type Definitions', () => {
  it('should allow valid InputEvent objects', () => {
    const event: InputEvent = {
      id: 'event-123',
      timestamp: '2023-10-01T12:00:00Z',
      source: 'mcp-client',
      content: 'Hello, world!',
      context: { retrievedMemories: [] },
    };
    expect(event.id).toBe('event-123');
    expect(event.source).toBe('mcp-client');
  });

  it('should allow valid ActionRequest objects', () => {
    const action: ActionRequest = {
      action_type: 'ignore',
      action_payload: { reason: 'No new information' },
    };
    expect(action.action_type).toBe('ignore');
    expect(action.action_payload.reason).toBe('No new information');
  });

  it('should allow valid LLMOutput objects', () => {
    const output: LLMOutput = {
      inner_thought: 'I should ignore this event.',
      action: {
        action_type: 'ignore',
        action_payload: {},
      },
    };
    expect(output.inner_thought).toBe('I should ignore this event.');
    expect(output.action.action_type).toBe('ignore');
  });

  it('should allow valid MemoryEntry objects', () => {
    const memory: MemoryEntry = {
      id: 'mem-1',
      timestamp: '2023-10-01T12:00:00Z',
      content: 'User prefers concise answers.',
      type: 'long_term',
    };
    expect(memory.type).toBe('long_term');
  });
});
