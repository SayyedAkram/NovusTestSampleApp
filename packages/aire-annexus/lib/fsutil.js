'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class HelixError extends Error {
  constructor(message) {
    super(message);
    this.name = 'HelixError';
  }
}

function isBinary(buf) {
  return buf.includes(0);
}

// CRLF -> LF for text; binary returned as-is. latin1 round-trips every byte, and
// 0x0D/0x0A never occur inside a UTF-8 multi-byte sequence, so this is lossless.
function normalizeEol(buf) {
  if (isBinary(buf)) return buf;
  const s = buf.toString('latin1');
  if (!s.includes('\r\n')) return buf;
  return Buffer.from(s.replace(/\r\n/g, '\n'), 'latin1');
}

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Line-ending-insensitive hash: a file that git checked out with CRLF
// (core.autocrlf=true) hashes the same as the LF copy that was installed.
function normHash(buf) {
  return sha256(normalizeEol(buf));
}

function lstatOrNull(p) {
  try {
    return fs.lstatSync(p);
  } catch (e) {
    if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return null;
    throw e;
  }
}

function readFileOrNull(p) {
  try {
    return fs.readFileSync(p);
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

function toAbs(root, rel) {
  return path.join(root, ...rel.split('/'));
}

// A relative POSIX path with no empty, "." or ".." segment and no drive or root prefix.
function isSafeRel(rel) {
  if (typeof rel !== 'string' || rel.length === 0) return false;
  if (rel.includes('\\') || rel.includes('\0')) return false;
  if (rel.startsWith('/') || /^[A-Za-z]:/.test(rel)) return false;
  return rel.split('/').every((s) => s !== '' && s !== '.' && s !== '..');
}

// Walks every component of `rel` under `root` without following symlinks.
// Throws when a component is a symlink, an intermediate component is not a
// directory, or the final component exists with the wrong type.
function checkPathSafe(root, rel, expect) {
  const segs = rel.split('/');
  let cur = root;
  for (let i = 0; i < segs.length; i++) {
    cur = path.join(cur, segs[i]);
    const st = lstatOrNull(cur);
    if (!st) return { exists: false };
    const shown = segs.slice(0, i + 1).join('/');
    if (st.isSymbolicLink()) {
      throw new HelixError(`${shown} is a symbolic link. aire-annexus does not write through symlinks; replace it with a real ${i < segs.length - 1 || expect === 'dir' ? 'directory' : 'file'} and re-run.`);
    }
    if (i < segs.length - 1) {
      if (!st.isDirectory()) throw new HelixError(`${shown} exists but is not a directory, so ${rel} cannot be written.`);
    } else if (expect === 'file' && !st.isFile()) {
      throw new HelixError(`${shown} exists but is not a regular file.`);
    } else if (expect === 'dir' && !st.isDirectory()) {
      throw new HelixError(`${shown} exists but is not a directory.`);
    }
  }
  return { exists: true };
}

function atomicWriteFile(abs, buf) {
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.aire-annexus-${process.pid}.tmp`;
  fs.writeFileSync(tmp, buf);
  if (process.platform !== 'win32' && abs.endsWith('.sh')) fs.chmodSync(tmp, 0o755);
  try {
    fs.renameSync(tmp, abs);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch (_) { /* best effort */ }
    throw e;
  }
}

// Regular files under rootAbs, as POSIX paths relative to it. Symlinks are never
// followed; they are returned separately so the caller can report them.
function walkFiles(rootAbs) {
  const files = [];
  const links = [];
  const visit = (abs, rel) => {
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${e.name}` : e.name;
      const childAbs = path.join(abs, e.name);
      if (e.isSymbolicLink()) links.push(childRel);
      else if (e.isDirectory()) visit(childAbs, childRel);
      else if (e.isFile()) files.push(childRel);
    }
  };
  if (lstatOrNull(rootAbs)) visit(rootAbs, '');
  return { files, links };
}

module.exports = {
  HelixError,
  isBinary,
  normalizeEol,
  sha256,
  normHash,
  lstatOrNull,
  readFileOrNull,
  toAbs,
  isSafeRel,
  checkPathSafe,
  atomicWriteFile,
  walkFiles,
};
