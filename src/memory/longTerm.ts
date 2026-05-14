import Database from 'better-sqlite3';
import path from 'path';
import { MemoryChunk } from '../types';
import { getEmbedding } from '../utils/ollama';

const DB_PATH = path.join(process.cwd(), 'data', 'long_term_memory.db');
let db: Database.Database | null = null;

export function initDB(): void {
  db = new Database(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      vector TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function cosineSimilarity(A: number[], B: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < A.length; i++) {
    dotProduct += A[i] * B[i];
    normA += A[i] * A[i];
    normB += B[i] * B[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function addLongTermMemory(content: string): Promise<void> {
  if (!db) initDB();
  const vector = await getEmbedding(content);
  const id = Date.now().toString(); // simple ID generator
  const stmt = db!.prepare('INSERT INTO memories (id, content, vector) VALUES (?, ?, ?)');
  stmt.run(id, content, JSON.stringify(vector));
}

export async function searchLongTermMemory(query: string, topK: number = 3): Promise<MemoryChunk[]> {
  if (!db) initDB();
  const queryVector = await getEmbedding(query);
  const rows = db!.prepare('SELECT id, content, vector, timestamp FROM memories').all() as any[];

  const scoredRows = rows.map(row => {
    const vector = JSON.parse(row.vector);
    const score = cosineSimilarity(queryVector, vector);
    return { ...row, vector, score };
  });

  scoredRows.sort((a, b) => b.score - a.score);
  return scoredRows.slice(0, topK);
}

// For testing purposes
export function closeDB(): void {
  if (db) {
    db.close();
    db = null;
  }
}
