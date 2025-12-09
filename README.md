## CPU Scheduling Simulator

Web-based simulator for classic CPU scheduling algorithms (FCFS, SJF, SRTF, Round Robin). Enter a workload, pick an algorithm, and view per-process completion, waiting, and turnaround times alongside averages. UI defaults to RTL and persists local state.

## Features
- FCFS, SJF (non-preemptive), SRTF (preemptive), and Round Robin with configurable quantum (defaults to `2`).
- Per-process metrics (completion, waiting, turnaround) plus average waiting and turnaround.
- Client-side persistence via `localStorage` for processes, last-used algorithm, and quantum.
- Responsive, modern UI (Vite + vanilla JS/CSS) with RTL layout support.
- Lightweight build: no backend required; runs entirely in the browser.

## Project Structure
- `index.html` — Entry HTML (RTL layout, font imports, favicon).
- `src/app.js` — Core logic, DOM interactions, scheduling algorithms, persistence.
- `src/style.css` — Styling and responsive layout.
- `public/` — Static assets (e.g., favicon).

## Algorithms (high level)
- **FCFS**: Sorts by arrival time; runs jobs in arrival order.
- **SJF (non-preemptive)**: Picks the shortest available burst; runs to completion.
- **SRTF (preemptive SJF)**: Always executes the job with the smallest remaining time; checks each time unit.
- **Round Robin**: Time-sliced execution with configurable quantum; preserves arrival order within the ready queue.

Each algorithm computes completion time, then derives turnaround (`completion - arrival`) and waiting (`turnaround - burst`); averages are displayed under the results table.

## Getting Started
### Prerequisites
- Node.js 18+ (recommended) and npm.

## Usage
1. Add processes via the form (ID, arrival time, burst time). All fields are required.
2. Clear the list with the “Clear All” action if needed.
3. Pick an algorithm. For Round Robin, set the quantum (time slice); if empty, the app uses `2`.
4. Results show a table plus average waiting/turnaround. The last-run algorithm auto-replays on reload if processes exist.

## Persistence
- Stored keys: processes (`scheduler_processes`), algorithm (`scheduler_algorithm`), quantum (`scheduler_quantum`).
- Data is kept in the browser’s `localStorage`; clearing browser data resets the app.

## Tech Stack
- Vite (build/dev), vanilla JavaScript, CSS, Google Fonts (Vazirmatn, Poppins).

## License
MIT — see `LICENSE`.


