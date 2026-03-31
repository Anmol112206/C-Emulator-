/**
 * CS2206 Assembler IDE — Terminal-style app.js
 */

'use strict';

// State 
let currentObjB64 = null;
let memPage       = 0;
const PAGE        = 64;
let memRows       = [];
let prevRegs      = {};
let currentFile   = '1.asm';

// DOM refs 
const editor      = document.getElementById('editor');
const lnNums      = document.getElementById('ln-nums');
const lstOut      = document.getElementById('lst-out');
const msgsLog     = document.getElementById('msgs-log');
const badgeEl     = document.getElementById('badge');
const btnAsm      = document.getElementById('btn-asm');
const btnRun      = document.getElementById('btn-run');
const btnRst      = document.getElementById('btn-rst');
const btnNew      = document.getElementById('btn-new');
const btnOpen     = document.getElementById('btn-open-local');
const btnSave     = document.getElementById('btn-save-local');
const btnClr      = document.getElementById('btn-clr-terminal');
const fileUpload  = document.getElementById('file-upload');
const pgLbl       = document.getElementById('pg-lbl');
const curPos      = document.getElementById('cur-pos');
const lnCount     = document.getElementById('ln-count');
const fnLbl       = document.getElementById('fname-lbl');

// Init 
window.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initEditor();
  initButtons();
  initFileUpload();
  renderMem([]);
  editor.value = '';
  setFileName('1.asm');
  initResizers();
  updateLines();
  updateStatus();
  msgTerminal('i', 'CS2206 Custom Assembler/Emulator Environment');
  msgTerminal('i', 'Terminal initialized. Ready for input.');
});

// Tab system 
function initTabs() {
  document.querySelectorAll('.btab').forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.target;
      document.querySelectorAll('#col-middle .pane').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.btab').forEach(t => t.classList.remove('active'));
      
      if (document.getElementById(targetId)) {
        document.getElementById(targetId).classList.add('active');
      }
      tab.classList.add('active');
    });
  });
}

function showTab(id) {
  const pane = document.getElementById(id);
  if (!pane) return;
  if (id === 'pn-msgs') return; 

  document.querySelectorAll('#col-middle .pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.btab').forEach(t => t.classList.remove('active'));
  
  pane.classList.add('active');
  const matchingTab = document.querySelector(`.btab[data-target="${id}"]`);
  if (matchingTab) matchingTab.classList.add('active');
}

// Editor
function initEditor() {
  updateLines();
  editor.addEventListener('input',  () => { updateLines(); updateStatus(); });
  editor.addEventListener('scroll', () => { lnNums.scrollTop = editor.scrollTop; });
  editor.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); insertAt('    '); }
  });
  editor.addEventListener('keyup',  updateStatus);
  editor.addEventListener('click',  updateStatus);
  updateStatus();
}

function updateLines() {
  const n = editor.value.split('\n').length;
  lnNums.innerHTML = Array.from({ length: n }, (_, i) => `<div>${i + 1}</div>`).join('');
}

function insertAt(str) {
  const s = editor.selectionStart, e = editor.selectionEnd;
  editor.value = editor.value.slice(0, s) + str + editor.value.slice(e);
  editor.selectionStart = editor.selectionEnd = s + str.length;
  updateLines();
}

function updateStatus() {
  const pre  = editor.value.slice(0, editor.selectionStart);
  const rows = pre.split('\n');
  if (curPos && lnCount) {
    curPos.textContent   = `Ln ${rows.length} Col ${rows[rows.length - 1].length + 1}`;
    lnCount.textContent  = `${editor.value.split('\n').length} lines`;
  }
}

// Button bindings 
function initButtons() {
  if (btnAsm) btnAsm.addEventListener('click', doAssemble);
  if (btnRun) btnRun.addEventListener('click', doRun);
  if (btnRst) btnRst.addEventListener('click', doReset);

  if (btnNew) btnNew.addEventListener('click', () => {
    if (!editor.value.trim() || confirm('Clear the editor?')) {
      editor.value = '';
      setFileName('1.asm');
      updateLines(); updateStatus(); doReset();
      clearMsgs();
      msgTerminal('i', 'Buffer cleared. Environment reset to 1.asm');
    }
  });

  if (btnClr) btnClr.addEventListener('click', () => {
    if(msgsLog) msgsLog.innerHTML = '$ ';
  });

  if (btnOpen) {
    btnOpen.addEventListener('click', () => {
      fileUpload.click();
    });
  }

  if (btnSave) {
    btnSave.addEventListener('click', doSaveFile);
  }

  const prev = document.getElementById('pg-prev');
  const next = document.getElementById('pg-next');
  if(prev) prev.addEventListener('click', () => {
    if (memPage > 0) { memPage--; renderMem(memRows); }
  });
  if(next) next.addEventListener('click', () => {
    memPage++; renderMem(memRows);
  });
}

function setFileName(name) {
  currentFile = name;
  if(fnLbl) fnLbl.textContent = name;
}

// File Operations 
function initFileUpload() {
  fileUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check extension
    if (!file.name.toLowerCase().endsWith('.asm')) {
      msgTerminal('e', `Error: File "${file.name}" is not acceptable. Only .asm files are allowed.`);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      editor.value = evt.target.result;
      setFileName(file.name);
      updateLines();
      updateStatus();
      doReset();
      msgTerminal('o', `Loaded file: ${file.name}`);
    };
    reader.readAsText(file);
    e.target.value = '';
  });
}

function doSaveFile() {
  const code = editor.value;
  const blob = new Blob([code], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFile;
  document.body.appendChild(a);
  a.click();
  
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 0);
  
  msgTerminal('i', `Download initiated for ${currentFile}`);
}

// Assemble 
async function doAssemble() {
  const code = editor.value;
  if (!code.trim()) {
    msgTerminal('e', 'bash: assemble: editor buffer is empty');
    return;
  }

  setBadge('running');
  if(btnAsm) btnAsm.disabled = true;
  msgTerminal('i', `$ ./asm ${currentFile}`);
  msgTerminal('i', `Assembling ${code.split('\n').length} lines...`);

  try {
    const resp = await fetch('/api/assemble', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ code }),
    });

    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();

    if (!data.ok) {
      if (data.errors && data.errors.length) {
        data.errors.forEach(e => msgTerminal('e', e));
      } else {
        msgTerminal('e', 'bash: asm: compilation failed with unknown error');
      }
      if(lstOut) lstOut.textContent = data.listing || '; Assembly failed.';
      setBadge('error');
      if(btnRun) btnRun.disabled  = true;
      currentObjB64    = null;
    } else {
      currentObjB64 = data.objB64;
      if(lstOut) lstOut.textContent = data.listing || '(no listing)';
      if (data.warnings && data.warnings.length) {
        data.warnings.forEach(w => msgTerminal('w', w));
      }
      msgTerminal('o', 'SUCCESS: Object code generated.');
      setBadge('ok');
      if(btnRun) btnRun.disabled  = false;
      resetRegs();
      renderMem([]);
      showTab('pn-lst');
    }

  } catch (e) {
    msgTerminal('e', 'bash: network: backend unreachable: ' + e.message);
    setBadge('error');
  } finally {
    if(btnAsm) btnAsm.disabled = false;
  }
}

// Run 
async function doRun() {
  if (!currentObjB64) {
    msgTerminal('e', 'bash: run: no object code found. assemble first.');
    return;
  }

  setBadge('running');
  if(btnRun) btnRun.disabled = true;
  msgTerminal('i', `$ ./emu ${currentFile.replace(/\.[^/.]+$/, "")}.obj`);

  try {
    const resp = await fetch('/api/run', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ objB64: currentObjB64 }),
    });

    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();

    // The backend provides memory and log
    memRows = data.memory || [];
    memPage = 0;
    renderMem(memRows);

    parseAndShowRegs(data.log || '');

    const log = (data.log || '').toLowerCase();
    const isTimeout = !!(data.timedOut || log.includes('time limit exceeded'));

    if (isTimeout) {
      msgTerminal('e', 'bash: emu: SIGXCPU (CPU time limit exceeded)');
      msgTerminal('e', 'Error: Execution exceeded 5 seconds. Possible infinite loop.');
      setBadge('error');
    } else if (!data.ok) {
      msgTerminal('e', 'bash: emu: runtime error signal 11 (Segmentation fault)');
      setBadge('error');
    } else {
      msgTerminal('o', 'Program execution completed successfully.');
      setBadge('idle');
    }

  } catch (e) {
    msgTerminal('e', 'bash: network: connection lost: ' + e.message);
    setBadge('error');
  } finally {
    if(btnRun) btnRun.disabled = false;
  }
}

// Reset 
function doReset() {
  currentObjB64 = null;
  if(btnRun) btnRun.disabled = true;
  memRows = []; memPage = 0;
  renderMem([]);
  resetRegs();
  setBadge('idle');
  if(lstOut) lstOut.textContent   = '; Assemble your program to see the disassembly here.';
}

// Registers 
function resetRegs() {
  prevRegs = {};
  ['A','B','PC','SP'].forEach(n => setReg(n, null));
}

function setReg(name, value) {
  const row = document.getElementById('rr-' + name);
  if (!row) return;
  const dEl = row.querySelector('.rd');

  if (value === null || value === undefined) {
    dEl.textContent = '00000000';
    prevRegs[name] = null;
    return;
  }

  dEl.textContent = value.toUpperCase();
  prevRegs[name] = value;
}

function parseAndShowRegs(log) {
  if (!log) return;
  const lines = log.split('\n');
  let found = false;

  lines.forEach(line => {
    const match = line.match(/REGISTER ([A-BPCS\d]+): ([0-9a-fA-F]+)/);
    if (match) {
      const name = match[1];
      const val  = match[2];
      setReg(name, val);
      found = true;
    }
  });

  const note = document.getElementById('reg-note');
  if(note) {
    if (found) note.textContent = 'Register state updated from dump.';
    else if (log.toLowerCase().includes('error:')) note.textContent = 'State unavailable (crash).';
  }
}

// Memory table 
function renderMem(rows) {
  const map = new Map(rows.map(r => [r.addr, r.value]));
  const start = memPage * PAGE;
  const end   = start  + PAGE;
  if(pgLbl) pgLbl.textContent = `0x${hex(start, 3)} – 0x${hex(end - 1, 3)}`;

  const tbody = document.getElementById('mem-body');
  if(!tbody) return;
  tbody.innerHTML = '';

  for (let i = start; i < end; i++) {
    const val = map.has(i) ? map.get(i) : 0;
    const tr  = document.createElement('tr');
    const u32  = val >>> 0;
    const hstr = u32.toString(16).padStart(8, '0').toUpperCase();
    const byte = val & 0xFF;
    const asc  = (byte >= 32 && byte < 127) ? String.fromCharCode(byte) : '.';

    tr.innerHTML = `<td>0x${hex(i,8)}</td><td>${hstr}</td><td>${asc}</td>`;
    tbody.appendChild(tr);
  }
}

function hex(n, pad) { return (n >>> 0).toString(16).padStart(pad || 8, '0'); }

// Status badge 
function setBadge(s) {
  if(!badgeEl) return;
  const labels = { idle:'Stopped', ok:'Stopped', error:'Error', running:'Running' };
  badgeEl.className = 'toolbar-status badge ' + s;
  badgeEl.textContent = labels[s] || s.toUpperCase();
}

// Terminal Log 
function clearMsgs() { if(msgsLog) msgsLog.innerHTML = '$ '; }

function msgTerminal(type, text) {
  const cls = type === 'e' ? 'le' : type === 'o' ? 'lo' : type === 'w' ? 'lw' : 'li';
  const prefix = document.createElement('span');
  prefix.className = 'lp';
  prefix.textContent = '$ ';

  const content = document.createElement('span');
  content.className = cls;
  content.textContent = text + '\n';

  if(msgsLog) {
    if (type !== 'i' && type !== 'o' && type !== 'e' && type !== 'w') {
       msgsLog.appendChild(prefix);
    }
    msgsLog.appendChild(content);
    msgsLog.parentElement.scrollTop = 1e9;
  }
}

// Resizer Logic 
function initResizers() {
  const leftResizer = document.getElementById('resizer-left');
  const rightResizer = document.getElementById('resizer-right');
  const termResizer  = document.getElementById('resizer-term');

  const colLeft  = document.getElementById('col-left');
  const colRight = document.getElementById('col-right');
  const pnTerm   = document.getElementById('pn-term');

  // Horizontal (Left)
  if (leftResizer && colLeft) {
    leftResizer.addEventListener('mousedown', e => {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      function onMouseMove(e) {
        const w = e.clientX - colLeft.getBoundingClientRect().left;
        if (w > 100 && w < 600) colLeft.style.width = w + 'px';
      }
      function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      }
    });
  }

  // Horizontal (Right)
  if (rightResizer && colRight) {
    rightResizer.addEventListener('mousedown', e => {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      function onMouseMove(e) {
        const w = colRight.parentElement.getBoundingClientRect().right - e.clientX;
        if (w > 150 && w < 600) colRight.style.width = w + 'px';
      }
      function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      }
    });
  }

  // Vertical (Terminal)
  if (termResizer && pnTerm) {
    termResizer.addEventListener('mousedown', e => {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      function onMouseMove(e) {
        const h = pnTerm.getBoundingClientRect().bottom - e.clientY;
        if (h > 80 && h < 500) pnTerm.style.height = h + 'px';
      }
      function onMouseUp() {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      }
    });
  }
}
