import {
  processImageFile,
  type ImageOutputFormat,
  type ProcessImageOptions,
  type ProcessImageResult,
} from '../image/process-image';

export type WorkerRequest = {
  readonly id: number;
  readonly file: File;
  readonly options: ProcessImageOptions;
};

export type WorkerResponse =
  | { readonly id: number; readonly ok: true; readonly result: ProcessImageResult }
  | { readonly id: number; readonly ok: false; readonly error: string };

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, file, options } = event.data;
  try {
    const result = await processImageFile(file, options);
    const response: WorkerResponse = { id, ok: true, result };
    self.postMessage(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Processing failed';
    const response: WorkerResponse = { id, ok: false, error: message };
    self.postMessage(response);
  }
};

// Satisfy TS module worker typing
export type { ImageOutputFormat };
