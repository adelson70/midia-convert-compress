import type { ProcessImageOptions, ProcessImageResult } from '../image/process-image';
import { processImageFile } from '../image/process-image';
import type { WorkerRequest, WorkerResponse } from '../workers/image-process.worker';

let worker: Worker | null = null;
let nextId = 1;

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('../workers/image-process.worker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return worker;
}

export function processImageInWorker(
  file: File,
  options: ProcessImageOptions,
  signal?: AbortSignal,
): Promise<ProcessImageResult> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }

  return new Promise((resolve, reject) => {
    const id = nextId++;
    const w = getWorker();

    function onMessage(event: MessageEvent<WorkerResponse>) {
      if (event.data.id !== id) return;
      cleanup();
      if (event.data.ok) resolve(event.data.result);
      else reject(new Error(event.data.error));
    }

    function onAbort() {
      cleanup();
      reject(new DOMException('Aborted', 'AbortError'));
    }

    function cleanup() {
      w.removeEventListener('message', onMessage);
      signal?.removeEventListener('abort', onAbort);
    }

    w.addEventListener('message', onMessage);
    signal?.addEventListener('abort', onAbort);

    const request: WorkerRequest = { id, file, options };
    w.postMessage(request);
  });
}

export async function processImage(
  file: File,
  options: ProcessImageOptions,
  useWorker: boolean,
  signal?: AbortSignal,
): Promise<ProcessImageResult> {
  if (useWorker && typeof Worker !== 'undefined') {
    try {
      return await processImageInWorker(file, options, signal);
    } catch {
      // Fall back to main thread if worker fails to start.
    }
  }
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  return processImageFile(file, options);
}
