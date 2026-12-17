# Terrarium (Currently Out Of Order)

**Terrarium** is a local-first personal knowledge ledger, bioluminescent spatial map (**Mindsight**), and hardware-gated Model Context Protocol (MCP) memory engine. Every captured thought, CLI session, web chat, note, or file is dated, hashed, chained to the record before it, and stored exclusively on your own machine.

## Core Architecture

| Layer | Module | Responsibilities |
| :--- | :--- | :--- |
| **Vault & Ledger** | `js/store.js` | Append-only `SHA-256` hash-chained entries, immutable version history (`supersedesId`), standalone `.proof.json` verification bundles, OpenTimestamps Merkle receipts, local lexical + semantic vector search, and bidirectional `[[WikiLink]]` sync. |
| **Privacy Firewall** | `js/store.js` | Pre-ingestion secret/key/recovery-phrase blocker, third-party health mention quarantine, encrypted/locked private entries, biometric/passcode assistant unlock gate, scrubbed outbound request audit log, and strict **No-AI Offline Mode**. |
| **Mindsight Canvas** | `js/renderer.js` | High-DPI HTML5 Canvas bioluminescent constellation renderer with a continuous projection slider morphing from an anatomical brainstem-and-cortex layout (`0%`) to tight semantic topic clusters (`100%`). |
| **MCP & Connectors** | `js/mcp-bridge.js` | Universal MCP JSON-RPC bridge for Claude Code, Claude Desktop, Codex, Gemini CLI, Cursor, Windsurf, and local LM Studio / Ollama models, plus one-word `undo` for agent actions. |
| **Native C++20 Core** | `cpp/terrarium_core.hpp` | Zero-dependency C++20 companion ledger and stdio JSON-RPC MCP daemon for native desktop and CLI integration. |

## Quick Start (Web App)

1. Serve the project directory with any static HTTP server (required for ES modules and `crypto.subtle`):
   ```bash
   python3 -m http.server 8080
