import fs from 'fs';
import path from 'path';

const LOCK_FILE_PATH = path.join(process.cwd(), 'app.lock');

export function acquireLock(): boolean {
  try {
    fs.writeFileSync(LOCK_FILE_PATH, process.pid.toString(), { flag: 'wx' });
    return true;
  } catch (err: any) {
    if (err.code === 'EEXIST') {
      return false; // Lock already exists
    }
    throw err;
  }
}

export function releaseLock(): void {
  try {
    if (fs.existsSync(LOCK_FILE_PATH)) {
      fs.unlinkSync(LOCK_FILE_PATH);
    }
  } catch (err) {
    console.error('Failed to release lock:', err);
  }
}
