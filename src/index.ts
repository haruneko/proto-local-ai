import { acquireLock, releaseLock } from './utils/lock';
import { processInputs } from './input';
import { processCoreLoop } from './core';
import { executeOutput } from './output';
import { addShortTermMemory } from './memory/shortTerm';
import { initDB, closeDB } from './memory/longTerm';

async function main() {
  if (!acquireLock()) {
    console.log('Another instance is currently running. Exiting.');
    process.exit(0);
  }

  try {
    console.log('Initializing Long-term Memory DB...');
    initDB();

    console.log('Processing Inputs...');
    const inputs = await processInputs();

    if (inputs.length === 0) {
      console.log('No inputs found. Running inner loop...');
      const response = await processCoreLoop(null);
      await executeOutput(response.action, response.inner_thought);
      addShortTermMemory({ type: 'output', timestamp: new Date().toISOString(), data: response });
    } else {
      for (const input of inputs) {
        console.log(`Processing input from ${input.source}...`);
        addShortTermMemory({ type: 'input', timestamp: new Date().toISOString(), data: input });

        const response = await processCoreLoop(input);

        await executeOutput(response.action, response.inner_thought);
        addShortTermMemory({ type: 'output', timestamp: new Date().toISOString(), data: response });
      }
    }

  } catch (err) {
    console.error('An error occurred during batch processing:', err);
  } finally {
    closeDB();
    releaseLock();
    console.log('Batch processing completed.');
  }
}

main();
