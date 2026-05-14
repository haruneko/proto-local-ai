export interface InputEvent {
  id: string;
  source: string;
  content: string;
  timestamp: string;
  context?: string[]; // Vector search results
}

export interface ActionRequest {
  action_type: 'reply' | 'remember' | 'update_working_memory' | 'ignore';
  action_payload: any;
}

export interface CoreResponse {
  inner_thought: string;
  action: ActionRequest;
}

export interface MemoryChunk {
  id: string;
  content: string;
  vector: number[];
  timestamp: string;
}
