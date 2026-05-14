/**
 * 入力層が整形してコアループに渡す共通イベント形式
 */
export interface InputEvent {
  /** 一意のイベントID */
  id: string;
  /** イベントの発生時刻 (ISO 8601) */
  timestamp: string;
  /** イベントのソース (例: "mcp-client", "file-watcher", "scheduler") */
  source: string;
  /** ペイロードとなるテキストやデータ */
  content: string;
  /** 自動想起等で付与された付加的な文脈 */
  context?: {
    retrievedMemories?: any[];
    [key: string]: any;
  };
}

/**
 * コアループがアウトプット層に実行を依頼する際のアクション要求形式
 */
export interface ActionRequest {
  /** アクションの種別 (例: "send_message", "search_memory", "write_file", "ignore") */
  action_type: string;
  /** アクションごとの具体的なパラメータ */
  action_payload: Record<string, any>;
}

/**
 * コアループ（LLM）が出力するJSONの全体構造（JSON Schemaのベース）
 */
export interface LLMOutput {
  /** AIの内的思考・独り言 (Inner Monologue) */
  inner_thought: string;
  /** 実行すべきアクション (1回につき1つ、または配列でも可。今回は単一を想定) */
  action: ActionRequest;
}

/**
 * 記憶管理に関する基本型（参考）
 */
export interface MemoryEntry {
  id: string;
  timestamp: string;
  content: string;
  type: 'short_term' | 'working' | 'long_term';
}
