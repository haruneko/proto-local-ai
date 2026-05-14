import fs from 'fs';
import path from 'path';
import { acquireLock, releaseLock } from '../../src/utils/lock';

const LOCK_FILE_PATH = path.join(process.cwd(), 'app.lock');

describe('Lock Utils', () => {
  afterEach(() => {
    if (fs.existsSync(LOCK_FILE_PATH)) {
      fs.unlinkSync(LOCK_FILE_PATH);
    }
  });

  it('should acquire lock successfully if not exists', () => {
    const success = acquireLock();
    expect(success).toBe(true);
    expect(fs.existsSync(LOCK_FILE_PATH)).toBe(true);
  });

  it('should fail to acquire lock if already exists', () => {
    fs.writeFileSync(LOCK_FILE_PATH, '1234');
    const success = acquireLock();
    expect(success).toBe(false);
  });

  it('should release lock successfully', () => {
    fs.writeFileSync(LOCK_FILE_PATH, '1234');
    releaseLock();
    expect(fs.existsSync(LOCK_FILE_PATH)).toBe(false);
  });
});
