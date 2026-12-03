export const maxSide = 4096;
export const raster = /^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/;
export const blank = () => ({ version: 1, width: 1080, height: 1080, background: '#ffffff', layers: [] });
export const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
export const kinds = ['image', 'text', 'sticker', 'bubble', 'shape', 'frame', 'hud', 'effect', 'privacy'];
const within = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
export const color = value => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

export function layer(kind, name, props = {}) {
  return { id: crypto.randomUUID(), kind, name, x: 100, y: 100, w: 300, h: 200,
    angle: 0, opacity: 1, fill: '#ffffff', ink: '#111827', stroke: '#111827',
    weight: 3, text: '', size: 48, font: 'sans', align: 'center', ...props };
}

export function validate(project) {
  if (project?.version !== 1 || ![project.width, project.height].every(n => Number.isInteger(n) && within(n, 64, maxSide))
    || !color(project.background) || !Array.isArray(project.layers) || project.layers.length > 100) {
    throw new Error('Invalid project.');
  }
  const ids = new Set();
  for (const item of project.layers) {
    if (!item || !kinds.includes(item.kind) || typeof item.id !== 'string' || ids.has(item.id)
      || typeof item.name !== 'string' || item.name.length > 200 || typeof item.text !== 'string' || item.text.length > 2000
      || ![item.x, item.y].every(n => within(n, -8192, 8192)) || ![item.w, item.h].every(n => within(n, 1, 8192))
      || !within(item.angle, -360, 360) || !within(item.opacity, 0, 1) || !within(item.size, 6, 500)
      || !within(item.weight, 0, 100) || ![item.fill, item.ink, item.stroke].every(color)
      || (item.groupId != null && (typeof item.groupId !== 'string' || item.groupId.length > 128))
      || (item.groupName != null && (typeof item.groupName !== 'string' || item.groupName.length > 100))
      || ['hidden','locked'].some(key => item[key] != null && typeof item[key] !== 'boolean')
      || (item.kind === 'image' && item.src != null && (typeof item.src !== 'string' || !raster.test(item.src)))) {
      throw new Error('Invalid project layer.');
    }
    ids.add(item.id);
  }
  return project;
}

export function history(initial) {
  const past = [], future = [];
  let current = initial;
  return {
    get current() { return current; },
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    commit(next) {
      if (current === next) return;
      past.push(current);
      if (past.length > 40) past.shift();
      future.length = 0;
      current = next;
    },
    undo() { if (past.length) { future.push(current); current = past.pop(); } },
    redo() { if (future.length) { past.push(current); current = future.pop(); } }
  };
}

export async function readPhoto(file) {
  if (!file || !/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) || file.size > 25 * 1024 ** 2) {
    throw new Error('Choose a PNG, JPEG, WebP, GIF or AVIF image under 25 MB.');
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return { src: canvas.toDataURL('image/webp', .94), w: canvas.width, h: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

let database;
function openDatabase() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('wzxu-photo-studio', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('projects');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}
export async function recovery(slot, project) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('projects', project ? 'readwrite' : 'readonly');
    const store = transaction.objectStore('projects');
    const request = project ? store.put(project, slot) : store.get(slot);
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error || new Error('Local project storage is unavailable.'));
  });
}

export async function updateRecovery(slot, update) {
  const db = await openDatabase();
  return new Promise((resolve,reject) => {
    const transaction = db.transaction('projects','readwrite');
    const store = transaction.objectStore('projects');
    const request = store.get(slot);
    let result, failure;
    request.onsuccess = () => {
      try {
        result = update(request.result);
        store.put(result,slot);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () => reject(failure || transaction.error || new Error('Local project storage is unavailable.'));
  });
}

export function download(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
