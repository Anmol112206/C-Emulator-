/**
 * CS2206 Assembler IDE — Node.js Server
 * Uses the actual asm.exe + emu.exe C++ binaries (no changes to C++ files).
 * Accepts ANY assembly code from the browser, compiles + runs it.
 *
 * Start:  node server.js
 * URL:    http://localhost:3000
 */

'use strict';

const http      = require('http');
const fs        = require('fs');
const path      = require('path');
const { execFile } = require('child_process');

// Paths 
const ROOT     = path.join(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'frontend');
const ASM_EXE  = path.join(ROOT, 'asm.exe');
const EMU_EXE  = path.join(ROOT, 'emu.exe');
const TMP_DIR  = path.join(ROOT, '_tmp');

// Ensure tmp directory exists
if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

// Verify executables exist 
if (!fs.existsSync(ASM_EXE)) {
  console.error(`[ERROR] asm.exe not found at: ${ASM_EXE}`);
  process.exit(1);
}
if (!fs.existsSync(EMU_EXE)) {
  console.error(`[ERROR] emu.exe not found at: ${EMU_EXE}`);
  process.exit(1);
}

// MIME types 
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css' : 'text/css',
  '.js'  : 'application/javascript',
  '.ico' : 'image/x-icon',
};

// Utility functions 

let _uid = 0;
function uniqueBase() {
  _uid++;
  return path.join(TMP_DIR, `prog_${Date.now()}_${_uid}`);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end',  () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type' : 'application/json',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

function readSafe(filepath) {
  try { return fs.readFileSync(filepath, 'utf8'); } catch { return ''; }
}

function rmSafe(filepath) {
  try { fs.unlinkSync(filepath); } catch { /* ok */ }
}

/**
 * Run an executable with arguments.
 * Returns { exitCode, timedOut, stdout, stderr }
 */
function runExe(exe, args, timeoutMs, cwd) {
  return new Promise(resolve => {
    execFile(exe, args, { timeout: timeoutMs, cwd: cwd || ROOT, windowsHide: true }, (err, stdout, stderr) => {
      resolve({
        exitCode : err ? (err.code ?? 1) : 0,
        timedOut : !!(err && err.killed),
        stdout   : (stdout || '').toString(),
        stderr   : (stderr || '').toString(),
      });
    });
  });
}


function parseMemory(logText) {
  // Split on "Initial State:" — take everything after the LAST occurrence
  const marker = 'Initial State:';
  const lastIdx = logText.lastIndexOf(marker);
  if (lastIdx === -1) return [];

  const block = logText.slice(lastIdx + marker.length);
  const rows  = [];

  for (const line of block.split('\n')) {
    const m = line.trim().match(/^([0-9a-fA-F]{8})\s+([0-9a-fA-F]{8})$/);
    if (m) {
      const addr  = parseInt(m[1], 16);
      const val32 = parseInt(m[2], 16);
      // Convert to signed 32-bit
      const signed = val32 > 0x7FFFFFFF ? val32 - 0x100000000 : val32;
      rows.push({ addr, value: signed });
    }
  }
  return rows;
}

// /api/assemble 
async function apiAssemble(req, res) {
  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch { return sendJSON(res, 400, { ok: false, errors: ['Bad request JSON'] }); }

  const code = (body.code || '').replace(/\r\n/g, '\n');
  if (!code.trim()) {
    return sendJSON(res, 200, { ok: false, errors: ['Editor is empty — write some assembly code first.'] });
  }

  const base    = uniqueBase();
  const asmFile = base + '.asm';
  const lstFile = base + '.lst';
  const objFile = base + '.obj';
  const logFile = base + '.log';

  fs.writeFileSync(asmFile, code, 'utf8');

  const { exitCode, timedOut, stdout, stderr } = await runExe(ASM_EXE, [path.basename(asmFile)], 8000, TMP_DIR);


  const listing   = readSafe(lstFile);
  const logText   = readSafe(logFile);
  const objExists = fs.existsSync(objFile);

  let objB64 = '';
  if (objExists) {
    objB64 = fs.readFileSync(objFile).toString('base64');
  }

  // Cleanup temp files
  rmSafe(asmFile);
  rmSafe(lstFile);
  rmSafe(objFile);
  rmSafe(logFile);

  if (timedOut) {
    return sendJSON(res, 200, { ok: false, errors: ['Assembler timed out (> 8s)'], listing });
  }

  
  if (!objExists || exitCode !== 0) {
    const rawLines = [
      ...logText.split('\n'),
      ...stderr.split('\n'),
      ...stdout.split('\n'),
    ].map(l => l.trim()).filter(Boolean);

    const seen = new Set();
    const errors = rawLines.filter(l => { if (seen.has(l)) return false; seen.add(l); return true; });

    if (!errors.length) {
      errors.push(`Assembly failed — asm.exe exited with code ${exitCode}. No object file produced.`);
    }
    return sendJSON(res, 200, { ok: false, errors, listing });
  }

  
  const warnings = [
    ...logText.split('\n'),
    ...stdout.split('\n'),
  ].map(l => l.trim()).filter(Boolean);

  return sendJSON(res, 200, {
    ok: true,
    errors: [],
    warnings,             
    listing: listing || '(no listing output)',
    objB64,
  });
}

// /api/run 
async function apiRun(req, res) {
  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch { return sendJSON(res, 400, { ok: false, errors: ['Bad request JSON'] }); }

  const objB64 = body.objB64 || '';
  if (!objB64) {
    return sendJSON(res, 200, { ok: false, errors: ['No object code — assemble first.'] });
  }

  const base    = uniqueBase();
  const objFile = base + '.obj';
  const logFile = base + '.log';

  fs.writeFileSync(objFile, Buffer.from(objB64, 'base64'));

  const { exitCode, timedOut } = await runExe(EMU_EXE, [path.basename(objFile)], 10000, TMP_DIR);


  const logText = readSafe(logFile);
  const memory  = parseMemory(logText);

  // Robustly detect timeouts from both Node server and internal C++ watchdog
  const internalTimeout = logText.toLowerCase().includes('time limit exceeded');
  const finalTimedOut   = !!(timedOut || internalTimeout);

  // Cleanup
  rmSafe(objFile);
  rmSafe(logFile);

  if (finalTimedOut) {
    return sendJSON(res, 200, {
      ok: false,
      log: logText + (timedOut ? '\n[Server] Process killed by OS (10s limit exceeded).' : ''),
      memory, 
      timedOut: true,
    });
  }

  const hasError = logText.toLowerCase().includes('error:') || 
                   logText.includes('Line ') || 
                   exitCode !== 0;

  return sendJSON(res, 200, {
    ok: !hasError,
    log: logText,
    memory,
    timedOut: false,
  });
}

// Static file server
function serveStatic(req, res) {
  const rawPath = req.url.split('?')[0];
  const relPath = rawPath === '/' ? 'index.html' : rawPath.replace(/^\//, '');
  const filePath = path.join(SITE_DIR, relPath);

  // Security: prevent directory traversal
  if (!filePath.startsWith(SITE_DIR + path.sep) && filePath !== SITE_DIR) {
    res.writeHead(403); return res.end('Forbidden');
  }

  try {
    const data = fs.readFileSync(filePath);
    const ext  = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('Not found: ' + relPath);
  }
}

// HTTP server
http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin' : '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  // API routes
  if (req.method === 'POST' && url === '/api/assemble') return apiAssemble(req, res);
  if (req.method === 'POST' && url === '/api/run')      return apiRun(req, res);

  // Static files
  if (req.method === 'GET') return serveStatic(req, res);

  res.writeHead(405); res.end('Method not allowed');

}).listen(3000, '127.0.0.1', () => {
  console.log('\n  ╔══════════════════════════════════════════════╗');
  console.log('  ║   CS2206 Assembler & Emulator IDE            ║');
  console.log('  ║   http://localhost:3000                      ║');
  console.log('  ║                                              ║');
  console.log('  ║   • Type any assembly code in the editor     ║');
  console.log('  ║   • Click [Assemble] → runs asm.exe          ║');
  console.log('  ║   • Click [Run]      → runs emu.exe          ║');
  console.log('  ║   • Press Ctrl+C to stop the server          ║');
  console.log('  ╚══════════════════════════════════════════════╝\n');
  console.log('  asm.exe :', ASM_EXE);
  console.log('  emu.exe :', EMU_EXE);
  console.log('  Tmp dir :', TMP_DIR);
  console.log('');
});
