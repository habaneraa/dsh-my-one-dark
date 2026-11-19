// Read-only ASAR access for validating the installed DSH. Never extracts or alters the installation.
import { open } from 'node:fs/promises';
async function openArchive(archive) {
  const file = await open(archive, 'r');
  try {
    const header = Buffer.alloc(16);
    const { bytesRead } = await file.read(header, 0, header.length, 0);
    const dataOffset = 8 + header.readUInt32LE(4);
    const jsonLength = header.readUInt32LE(12);
    if (bytesRead !== header.length || header.readUInt32LE(0) !== 4 ||
        dataOffset > (await file.stat()).size || jsonLength === 0 || jsonLength > dataOffset - header.length) {
      throw new Error('Invalid ASAR header: ' + archive);
    }
    const json = Buffer.alloc(jsonLength);
    if ((await file.read(json, 0, json.length, header.length)).bytesRead !== json.length) {
      throw new Error('Truncated ASAR index: ' + archive);
    }
    return { file, index: JSON.parse(json.toString()), dataOffset };
  } catch (error) { await file.close(); throw error; }
}
export async function readAsarEntry(archive, name) {
  const { file, index, dataOffset } = await openArchive(archive);
  try {
    let entry = index;
    for (const part of name.split('/')) {
      entry = entry.files?.[part];
      if (!entry) throw new Error('Missing ASAR entry: ' + name);
    }
    if (entry.unpacked) throw new Error('Expected a packed text entry: ' + name);
    const bytes = Buffer.alloc(entry.size);
    const { bytesRead } = await file.read(bytes, 0, bytes.length, dataOffset + Number(entry.offset));
    if (bytesRead !== bytes.length) throw new Error('Truncated ASAR entry: ' + name);
    return bytes.toString('utf8');
  } finally { await file.close(); }
}
export async function listAsarEntries(archive) {
  const { file, index } = await openArchive(archive);
  try {
    const entries = [];
    const walk = (node, prefix = '') => {
      for (const [name, value] of Object.entries(node.files ?? {})) {
        const path = prefix ? prefix + '/' + name : name;
        if (value.files) walk(value, path); else entries.push(path);
      }
    };
    walk(index);
    return entries;
  } finally { await file.close(); }
}
