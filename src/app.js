// Core process model
class Process {
    constructor(id, arrivalTime, burstTime) {
        this.id = id;
        this.arrivalTime = arrivalTime;
        this.burstTime = burstTime;
        this.remainingTime = burstTime;
        this.completionTime = 0;
        this.turnaroundTime = 0;
        this.waitingTime = 0;
    }
}

// State
let processes = [];
let lastAlgorithm = null;

// DOM hooks
const processForm = document.getElementById("process-form");
const processList = document.getElementById("process-list");
const resultsDiv = document.getElementById("results");
const clearBtn = document.getElementById("clear-processes");
const algorithmButtons = document.querySelectorAll("[data-alg]");
const quantumInput = document.getElementById("quantum");

// Storage keys
const STORAGE_KEYS = {
    processes: "scheduler_processes",
    algorithm: "scheduler_algorithm",
    quantum: "scheduler_quantum",
};

// Helpers
const cloneProcesses = (items) =>
    items.map((p) => new Process(p.id, p.arrivalTime, p.burstTime));

const calculateAverages = (items) => {
    let totalWaiting = 0;
    let totalTurnaround = 0;
    items.forEach((p) => {
        p.turnaroundTime = p.completionTime - p.arrivalTime;
        p.waitingTime = p.turnaroundTime - p.burstTime;
        totalWaiting += p.waitingTime;
        totalTurnaround += p.turnaroundTime;
    });
    return {
        avgWaiting: totalWaiting / items.length,
        avgTurnaround: totalTurnaround / items.length,
    };
};

const persistProcesses = () =>
    localStorage.setItem(STORAGE_KEYS.processes, JSON.stringify(processes));

const persistAlgorithm = (alg) =>
    localStorage.setItem(STORAGE_KEYS.algorithm, alg);

const persistQuantum = (value) =>
    localStorage.setItem(STORAGE_KEYS.quantum, String(value));

const setActiveAlgorithmButton = (alg) => {
    algorithmButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.alg === alg);
    });
};

const getQuantumValue = () => {
    const quantumInputValue = parseInt(quantumInput.value, 10);
    return Number.isNaN(quantumInputValue) ? 2 : quantumInputValue;
};

const loadState = () => {
    const storedProcesses = localStorage.getItem(STORAGE_KEYS.processes);
    if (storedProcesses) {
        try {
            const parsed = JSON.parse(storedProcesses);
            processes = parsed.map(
                (p) => new Process(p.id, p.arrivalTime, p.burstTime)
            );
        } catch (err) {
            processes = [];
        }
    }

    const storedQuantum = localStorage.getItem(STORAGE_KEYS.quantum);
    if (storedQuantum !== null) {
        quantumInput.value = storedQuantum;
    }

    const storedAlgorithm = localStorage.getItem(STORAGE_KEYS.algorithm);
    if (storedAlgorithm) {
        lastAlgorithm = storedAlgorithm;
        setActiveAlgorithmButton(lastAlgorithm);
    }
};

const renderProcessList = () => {
    processList.innerHTML = "";
    if (processes.length === 0) {
        processList.innerHTML = '<li class="muted">هیچ فرآیندی اضافه نشده است.</li>';
        return;
    }
    processes.forEach((p, index) => {
        const li = document.createElement("li");
        li.innerHTML = `<span><strong>${p.id}</strong> — ورود: ${p.arrivalTime} ، اجرا: ${p.burstTime}</span>`;
        const removeBtn = document.createElement("button");
        removeBtn.className = "remove-btn";
        removeBtn.textContent = "حذف";
        removeBtn.addEventListener("click", () => {
            processes.splice(index, 1);
            renderProcessList();
            persistProcesses();
        });
        li.appendChild(removeBtn);
        processList.appendChild(li);
    });
};

const displayResults = (items, algorithmLabel, schedule = null) => {
    const { avgWaiting, avgTurnaround } = calculateAverages(items);
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    ["شناسه", "ورود", "اجرا", "تکمیل", "انتظار", "بازگشت"].forEach(
        (text) => {
            const th = document.createElement("th");
            th.textContent = text;
            headerRow.appendChild(th);
        }
    );
    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    items.forEach((p) => {
        const row = document.createElement("tr");
        [
            p.id,
            p.arrivalTime,
            p.burstTime,
            p.completionTime,
            p.waitingTime,
            p.turnaroundTime,
        ].forEach((val) => {
            const td = document.createElement("td");
            td.textContent = val;
            row.appendChild(td);
        });
        tbody.appendChild(row);
    });
    table.appendChild(tbody);

    resultsDiv.innerHTML = "";
    const heading = document.createElement("h3");
    heading.textContent = algorithmLabel;
    resultsDiv.appendChild(heading);
    resultsDiv.appendChild(table);

    const averages = document.createElement("p");
    averages.className = "averages";
    averages.textContent = `میانگین انتظار: ${avgWaiting.toFixed(
        2
    )} | میانگین بازگشت : ${avgTurnaround.toFixed(2)}`;
    resultsDiv.appendChild(averages);

    // Optional Gantt chart (after main table and averages)
    if (schedule && schedule.length > 0) {
        const ganttWrapper = document.createElement("div");
        ganttWrapper.className = "gantt";

        const ganttTitle = document.createElement("h4");
        ganttTitle.className = "gantt-title";
        ganttTitle.textContent = "نمودار گانت";
        ganttWrapper.appendChild(ganttTitle);

        const ganttRow = document.createElement("div");
        ganttRow.className = "gantt-row";

        const timePoints = new Set();

        schedule.forEach((segment) => {
            const duration = segment.end - segment.start;
            if (duration <= 0) return;

            const block = document.createElement("div");
            block.className = "gantt-block";
            block.style.flex = String(duration);

            const label = document.createElement("span");
            label.className = "gantt-label";
            label.textContent = segment.id;
            block.appendChild(label);

            ganttRow.appendChild(block);

            timePoints.add(segment.start);
            timePoints.add(segment.end);
        });

        ganttWrapper.appendChild(ganttRow);

        const ticksRow = document.createElement("div");
        ticksRow.className = "gantt-ticks";

        const sortedPoints = Array.from(timePoints).sort((a, b) => a - b);
        if (sortedPoints.length > 0) {
            const minTime = sortedPoints[0];
            const maxTime = sortedPoints[sortedPoints.length - 1];
            const total = Math.max(1, maxTime - minTime);

            sortedPoints.forEach((t) => {
                const tick = document.createElement("span");
                tick.className = "gantt-tick";
                tick.textContent = t;
                const ratio = (t - minTime) / total;
                tick.style.left = `${ratio * 100}%`;
                ticksRow.appendChild(tick);
            });
        }

        ganttWrapper.appendChild(ticksRow);

        resultsDiv.appendChild(ganttWrapper);
    }
};

// Algorithms
const fcfs = (items) => {
    const processesCopy = cloneProcesses(items).sort(
        (a, b) => a.arrivalTime - b.arrivalTime
    );
    let currentTime = 0;
    const schedule = [];
    processesCopy.forEach((p) => {
        if (currentTime < p.arrivalTime) {
            currentTime = p.arrivalTime;
        }
        const start = currentTime;
        const end = start + p.burstTime;
        currentTime = end;
        p.completionTime = end;
        schedule.push({ id: p.id, start, end });
    });
    displayResults(processesCopy, "FCFS", schedule);
};

const sjf = (items) => {
    let remaining = cloneProcesses(items).sort(
        (a, b) => a.arrivalTime - b.arrivalTime
    );
    const completed = [];
    let currentTime = 0;
    const schedule = [];
    while (remaining.length > 0) {
        const available = remaining.filter((p) => p.arrivalTime <= currentTime);
        if (available.length === 0) {
            currentTime = remaining[0].arrivalTime;
            continue;
        }
        available.sort((a, b) => a.burstTime - b.burstTime);
        const shortest = available[0];
        const start = currentTime;
        const end = start + shortest.burstTime;
        currentTime = end;
        shortest.completionTime = end;
        schedule.push({ id: shortest.id, start, end });
        completed.push(shortest);
        remaining = remaining.filter((p) => p !== shortest);
    }
    displayResults(completed, "SJF (غیر پیش‌گیرانه)", schedule);
};

const srtf = (items) => {
    const all = cloneProcesses(items).sort(
        (a, b) => a.arrivalTime - b.arrivalTime
    );
    const completed = [];
    let currentTime = 0;
    const schedule = [];
    let current = null;
    let currentStart = 0;
    while (completed.length < all.length) {
        const available = all.filter(
            (p) => p.arrivalTime <= currentTime && p.remainingTime > 0
        );
        if (available.length === 0) {
            currentTime += 1;
            continue;
        }
        available.sort((a, b) => a.remainingTime - b.remainingTime);
        const shortest = available[0];

        if (!current || current.id !== shortest.id) {
            if (current) {
                schedule.push({ id: current.id, start: currentStart, end: currentTime });
            }
            current = shortest;
            currentStart = currentTime;
        }

        shortest.remainingTime -= 1;
        currentTime += 1;
        if (shortest.remainingTime === 0) {
            shortest.completionTime = currentTime;
            completed.push(shortest);
        }
    }

    if (current) {
        schedule.push({ id: current.id, start: currentStart, end: currentTime });
    }

    displayResults(all, "SRTF (پیش‌گیرانه)", schedule);
};

const rr = (items, quantum = 2) => {
    const all = cloneProcesses(items).sort(
        (a, b) => a.arrivalTime - b.arrivalTime
    );
    const queue = [];
    let currentTime = 0;
    let index = 0;
    const schedule = [];

    while (queue.length > 0 || index < all.length) {
        while (index < all.length && all[index].arrivalTime <= currentTime) {
            queue.push(all[index]);
            index++;
        }

        if (queue.length === 0) {
            currentTime = all[index].arrivalTime;
            continue;
        }

        const current = queue.shift();
        const slice = Math.min(quantum, current.remainingTime);

        const start = currentTime;
        for (let i = 0; i < slice; i++) {
            current.remainingTime -= 1;
            currentTime += 1;
            while (index < all.length && all[index].arrivalTime <= currentTime) {
                queue.push(all[index]);
                index++;
            }
        }
        const end = currentTime;
        schedule.push({ id: current.id, start, end });

        if (current.remainingTime > 0) {
            queue.push(current);
        } else {
            current.completionTime = currentTime;
        }
    }

    displayResults(all, `Round Robin (q=${quantum})`, schedule);
};

// Events
processForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("process-id").value.trim();
    const arrival = parseInt(document.getElementById("arrival-time").value, 10);
    const burst = parseInt(document.getElementById("burst-time").value, 10);
    if (!id || Number.isNaN(arrival) || Number.isNaN(burst)) return;
    processes.push(new Process(id, arrival, burst));
    persistProcesses();
    renderProcessList();
    processForm.reset();
});

clearBtn.addEventListener("click", () => {
    processes = [];
    persistProcesses();
    renderProcessList();
    resultsDiv.innerHTML = '<p class="muted">همهٔ فرآیندها پاک شدند.</p>';
});

const runSelectedAlgorithm = (alg) => {
    if (processes.length === 0) {
        alert("لطفاً حداقل یک فرآیند اضافه کنید.");
        return;
    }
    lastAlgorithm = alg;
    setActiveAlgorithmButton(alg);
    const quantum = getQuantumValue();
    persistAlgorithm(alg);
    persistQuantum(quantum);
    resultsDiv.innerHTML = "";
    if (alg === "FCFS") fcfs(processes);
    else if (alg === "SJF") sjf(processes);
    else if (alg === "SRTF") srtf(processes);
    else if (alg === "RR") rr(processes, quantum);
};

algorithmButtons.forEach((btn) => {
    btn.addEventListener("click", () => runSelectedAlgorithm(btn.dataset.alg));
});

loadState();
renderProcessList();

// Auto-run last algorithm if available
if (processes.length > 0 && lastAlgorithm) {
    runSelectedAlgorithm(lastAlgorithm);
}

