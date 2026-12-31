const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const NAKSHAS_FILE = path.resolve(__dirname, '../../../database/nakshas.json');

function readAll() {
  try {
    if (!fs.existsSync(NAKSHAS_FILE)) return [];
    const raw = fs.readFileSync(NAKSHAS_FILE, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeAll(items) {
  const dir = path.dirname(NAKSHAS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(NAKSHAS_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function findNakshas({ marla, status } = {}) {
  let items = readAll();
  if (marla !== undefined && marla !== '') {
    const m = Number(marla);
    items = items.filter((n) => Number(n.plotSizeMarla) === m);
  }
  if (status) {
    items = items.filter((n) => n.feasibilityStatus === status);
  }
  return items.sort((a, b) => Number(b.rankScore || 0) - Number(a.rankScore || 0));
}

function findById(id) {
  return readAll().find((n) => n.id === id || n._id === id) || null;
}

function saveNaksha(doc) {
  const items = readAll();
  const id = doc.id || crypto.randomUUID();
  const record = {
    _id: doc._id || `naksha_${doc.plotSizeMarla || 5}m_${Date.now()}`,
    id,
    ...doc,
    createdAt: doc.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  items.unshift(record);
  writeAll(items);
  return record;
}

module.exports = {
  NAKSHAS_FILE,
  findNakshas,
  findById,
  saveNaksha
};
