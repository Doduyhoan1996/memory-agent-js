# Setup Guide: .gitignore

This project `RAG` uses a `.gitignore` file to ensure that local development files are not accidentally committed to the repository.

## Excluded Files and Folders

The following patterns are currently excluded via `.gitignore`:

### 1. Dependencies
- `node_modules/`: These are large and can be re-installed using `npm install`.

### 2. Environment Variables
- `.env`, `.env.local`, etc.: These contain sensitive information like API keys and should **never** be shared publicly. Use `.env.example` as a template for other collaborators.

### 3. Databases (SQLite)
- `data/*.db`, `data/*.sqlite`: The project's local database files (like `memory_agent.db`) are excluded to avoid syncing local data states.

### 4. Build and Meta-Information
- `dist/`, `build/`, `.next/`: Generated build artifacts.
- `.vscode/`, `.idea/`: IDE-specific settings that may vary by developer.
- `.DS_Store`, `Thumbs.db`: Operating system artifacts.

## Best Practices
- Always check `.gitignore` before committing a new file type that might be machine-specific or sensitive.
- If you need to track a file that is currently ignored, you can force it with `git add -f <file>`, though it's recommended to update `.gitignore` instead.
