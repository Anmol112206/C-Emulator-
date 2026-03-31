# CS2206 Assembler & Emulator Web IDE

A modern, web-based integrated development environment (IDE) for assembly language programming. This platform provides a seamless interface to write, assemble, and execute assembly code using custom C++ binaries, with real-time visualization of memory.

---

## System Architecture

The project is built with a **decoupled architecture**, where a lightweight Node.js backend acts as a bridge between the frontend and native system binaries.

### Components
1.  **Frontend**: A responsive JS/CSS application with a terminal-style UI for feedback and interactive dashboards.
2.  **Backend**: A Node.js `http` server that manages process spawning, file I/O, and data parsing.
3.  **Core Binaries**: 
    *   `asm.exe`: The custom C++ assembler.
    *   `emu.exe`: The custom C++ emulator with runtime state dump capabilities.

---

## Folder Structure

```text
CS2206_2402CS02/
├── backend/            # Node.js server (server.js)
├── frontend/           # Web interface (HTML, CSS, JS)
├── _tmp/               # Isolated workspace for temporary build artifacts
├── src/                # C++ Source code for the Assembler/Emulator
├── include/            # C++ Header files
├── tests/              # Assembly test cases (.asm)
├── asm.exe             # Assembler binary
└── emu.exe             # Emulator binary
```

---

## The Execution Flow: Code to Execution

The platform follows a strict pipeline to ensure safety and accuracy during the build-and-run process.

### 1 Assembly Phase (Compiling)
When you click **[Assemble]**:
1.  **Transport**: The source code is sent from the browser to `/api/assemble` via POST.
2.  **Staging**: The backend creates a unique temporary file (e.g., `_tmp/prog_123.asm`).
3.  **Processing**: The backend spawns `asm.exe` using `child_process.execFile`.
4.  **Artifacts**: The assembler generates a listing file (`.lst`) and an object file (`.obj`).
5.  **Response**: The backend reads these files and returns the listing text and a **Base64-encoded** version of the object code to the frontend.

### 2 Emulation Phase (Running)
When you click **[Run]**:
1.  **Transport**: The frontend sends the Base64 object code to `/api/run`.
2.  **Staging**: The backend reconstructs the `.obj` file in `_tmp/`.
3.  **Processing**: The backend spawns `emu.exe`. To prevent infinite loops, a **5-second watchdog** is implemented; if exceeded, the process is terminated.
4.  **State Capture**: The emulator dumps the final register values and memory state to a log file.
5.  **Parsing**: The backend parses this log, extracting:
    *   **Registers**: Values for A, B, PC, SP, etc.
    *   **Memory**: Address-value pairs for the execution state.
6.  **Visualization**: The frontend receives the JSON results and populates the **Register Dashboard** and **Memory Table**.

---

## Backend Integration Details

### Process Isolation & Safety
The backend uses a dedicated `_tmp/` folder to prevent clutter. Every execution is assigned a unique ID to allow parallel users without file collisions.
```javascript
// Example of unique file creation in server.js
function uniqueBase() {
  _uid++;
  return path.join(TMP_DIR, `prog_${Date.now()}_${_uid}`);
}
```

### Log Parsing Logic
The backend includes a specialized parser that looks for the `Initial State:` and `REGISTER` markers in the emulator output to build a structured snapshot of the virtual machine's memory.

---

## Frontend Features

*   **Terminal Output**: A Linux-style terminal console that provides detailed feedback from the compiler and runtime.
*   **Editor**: A lightweight code editor with line numbering and tab support.
*   **Live Memory View**: Paginated view of memory addresses (64 rows per page) with Hex and ASCII modes.
*   **Register Inspector**: Highlights immediate changes in machine state after execution.

---

## Getting Started

### Prerequisites
*   Node.js (v14 or higher)
*   Windows environment (to run `.exe` binaries natively)

### Setup
1.  Open a terminal in the project root.
2.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
3.  Start the server:
    ```bash
    node server.js
    ```
4.  Open your browser to: `http://localhost:3000`

---