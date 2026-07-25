import JSZip from 'jszip';

export async function createZipFromFiles(files: readonly File[]): Promise<Blob> {
  const zip = new JSZip();
  const used = new Map<string, number>();

  for (const file of files) {
    let name = file.name || 'file';
    const count = used.get(name) ?? 0;
    if (count > 0) {
      const dot = name.lastIndexOf('.');
      if (dot > 0) {
        name = `${name.slice(0, dot)}-${count}${name.slice(dot)}`;
      } else {
        name = `${name}-${count}`;
      }
    }
    used.set(file.name, count + 1);
    zip.file(name, await file.arrayBuffer());
  }

  return zip.generateAsync({ type: 'blob' });
}

export async function extractZip(file: File): Promise<{ name: string; blob: Blob }[]> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const entries: { name: string; blob: Blob }[] = [];

  for (const [path, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    const blob = await entry.async('blob');
    entries.push({ name: path, blob });
  }

  return entries;
}

export async function zipBlobs(
  items: readonly { name: string; blob: Blob }[],
): Promise<Blob> {
  const zip = new JSZip();
  for (const item of items) {
    zip.file(item.name, await item.blob.arrayBuffer());
  }
  return zip.generateAsync({ type: 'blob' });
}
