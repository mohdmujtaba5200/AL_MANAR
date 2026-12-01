import { ScanCommand, GetCommand, PutCommand, DeleteCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { ListObjectsV2Command, PutObjectCommand } from '@aws-sdk/client-s3';
import { clients } from './aws';
import { CFG } from './config';
import { mergeSettings } from './defaults';
import { byDate, slugify } from './util';

const T = CFG.tables;
const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/webm': 'webm' };

// Resize big photos in the browser so pages stay fast and storage stays cheap.
async function shrink(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.82));
  return { body: new Uint8Array(await blob.arrayBuffer()), type: blob.type };
}

// Everything the admin does to AWS lives here.
// Published articles live in the "Articles" table; drafts and archived ones in "ArchivedArticles" (hidden from the public).
export function makeApi() {
  const { db, s3 } = clients();
  const send = (cmd) => db.send(cmd);
  const get = async (TableName, Key) => (await send(new GetCommand({ TableName, Key }))).Item;
  const scan = async (TableName) => {
    const out = [];
    let ExclusiveStartKey;
    do {
      const r = await send(new ScanCommand({ TableName, ExclusiveStartKey }));
      out.push(...(r.Items || []));
      ExclusiveStartKey = r.LastEvaluatedKey;
    } while (ExclusiveStartKey);
    return out;
  };

  const api = {
    async articles() {
      const [pub, other] = await Promise.all([scan(T.articles), scan(T.archive)]);
      return [
        ...pub.map((a) => ({ ...a, status: 'published' })),
        ...other.filter((a) => !String(a.id).startsWith('__')).map((a) => ({ ...a, status: a.status === 'draft' ? 'draft' : 'archived' })),
      ].sort(byDate);
    },

    async uniqueId(title) {
      const base = slugify(title) || `post-${Date.now().toString(36)}`;
      for (let n = 1; n < 30; n++) {
        const id = n === 1 ? base : `${base}-${n}`;
        const [a, b] = await Promise.all([get(T.articles, { id }), get(T.archive, { id })]);
        if (!a && !b) return id;
      }
      return `${base}-${Date.now().toString(36)}`;
    },

    // status: 'published' | 'draft' | 'archived'. Moves the article to the right table in one safe step.
    async save(a, status) {
      const item = { ...a, status, updatedAt: new Date().toISOString() };
      const [to, from] = status === 'published' ? [T.articles, T.archive] : [T.archive, T.articles];
      await send(new TransactWriteCommand({ TransactItems: [{ Put: { TableName: to, Item: item } }, { Delete: { TableName: from, Key: { id: a.id } } }] }));
      return item;
    },

    // Permanent. Point-in-time recovery on the tables is the safety net.
    remove: (a) => Promise.all([T.articles, T.archive].map((TableName) => send(new DeleteCommand({ TableName, Key: { id: a.id } })))),

    async settings() {
      const rows = await scan(T.settings);
      return mergeSettings(Object.fromEntries(rows.map((r) => [r.key, r.value])));
    },
    saveSettings: ({ site, menu, pages }) =>
      Promise.all(Object.entries({ site, menu, pages }).map(([key, value]) => send(new PutCommand({ TableName: T.settings, Item: { key, value } })))),

    // The Amplify "build hook" URL is kept in the private table so visitors cannot read it.
    hook: async () => (await get(T.archive, { id: '__config' }))?.hook || '',
    setHook: (hook) => send(new PutCommand({ TableName: T.archive, Item: { id: '__config', hook } })),
    async rebuild() {
      const hook = await api.hook();
      if (!hook) return false;
      await fetch(hook, { method: 'POST', mode: 'no-cors' });
      return true;
    },

    async subscribers() {
      return (await scan(T.subscribers)).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    },

    async upload(file) {
      let body, type = file.type;
      if (type.startsWith('image/') && !/gif|svg/.test(type)) ({ body, type } = await shrink(file));
      else if (type === 'image/gif' || /^video\/(mp4|webm)$/.test(type)) {
        if (file.size > 50e6) throw new Error('Files must be under 50 MB. For longer videos, paste a YouTube or Vimeo link instead.');
        body = new Uint8Array(await file.arrayBuffer());
      } else throw new Error('Please use a JPG, PNG, WebP, GIF, MP4 or WebM file.');
      const d = new Date();
      const Key = `public/${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.${EXT[type]}`;
      await s3.send(new PutObjectCommand({ Bucket: CFG.bucket, Key, Body: body, ContentType: type, CacheControl: 'public,max-age=31536000,immutable' }));
      return `${CFG.mediaBase}/${Key}`;
    },

    async media() {
      const r = await s3.send(new ListObjectsV2Command({ Bucket: CFG.bucket, Prefix: 'public/', MaxKeys: 200 }));
      return (r.Contents || []).sort((a, b) => b.LastModified - a.LastModified).map((o) => ({ url: `${CFG.mediaBase}/${o.Key}`, size: o.Size, at: o.LastModified }));
    },
  };
  return api;
}
