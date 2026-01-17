/**
 * KVLTXRE TERMINAL - CORE LOGIC
 * Pure Vanilla JS Implementation
 */

// --- State Management ---
const INITIAL_DATA = {
    meta: {
        app: "KVLTXRE Dashboard",
        version: "2.3.0",
        created: new Date().toISOString(),
        lastSaved: new Date().toISOString(),
    },
    projects: []
};

let appData = null;
let fileHandle = null;
let activeTags = new Set();
let tempTags = []; // For the modal

// --- Browser Feature Detection ---
// File System Access API is Chrome/Desktop only.
// Mobile/Safari/Firefox need fallbacks.
const supportsFileSystem = 'showOpenFilePicker' in window;

// --- DOM Elements ---
const screens = {
    intro: document.getElementById('screen-intro'),
    dashboard: document.getElementById('screen-dashboard'),
    modal: document.getElementById('project-modal')
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    setupEventListeners();
    updateEnvironmentStatus();
});

function updateEnvironmentStatus() {
    const el = document.getElementById('version-display');
    if (supportsFileSystem) {
        el.innerText = "v2.3.0 // DIRECT ACCESS // SYSTEM READY";
    } else {
        el.innerText = "v2.3.0 // UNIVERSAL MODE // MOBILE READY";
        el.style.color = "#a1a1aa";
    }
}

function setupEventListeners() {
    // Mount / Create
    document.getElementById('btn-mount').addEventListener('click', mountDatabase);
    document.getElementById('btn-create').addEventListener('click', createDatabase);

    // Hidden Input Listener for Mobile Import
    document.getElementById('file-import').addEventListener('change', handleLegacyImport);

    // Modal Controls
    document.getElementById('btn-new-project').addEventListener('click', () => openModal());
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);
    document.getElementById('btn-save-project').addEventListener('click', saveProjectFromModal);

    // Tag Input in Modal
    document.getElementById('input-tag').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTagToModal(e.target.value);
            e.target.value = '';
        }
    });
}

// --- Universal Database Logic ---

async function mountDatabase() {
    if (supportsFileSystem) {
        try {
            const [handle] = await window.showOpenFilePicker({
                types: [{ description: 'KVLTXRE Database', accept: { 'application/json': ['.json'] } }],
                multiple: false
            });
            fileHandle = handle;
            const file = await fileHandle.getFile();
            const text = await file.text();
            processLoadedData(text);
        } catch (err) {
            console.warn("Mount Cancelled or Failed", err);
        }
    } else {
        // Fallback: Trigger File Input
        document.getElementById('file-import').click();
    }
}

async function handleLegacyImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => processLoadedData(e.target.result);
    reader.readAsText(file);
    
    // Reset value so we can load same file again if needed
    event.target.value = ''; 
}

function processLoadedData(jsonString) {
    try {
        appData = JSON.parse(jsonString);
        switchScreen('dashboard');
    } catch (e) {
        alert("CRITICAL ERROR: DATA CORRUPTION DETECTED");
        appData = INITIAL_DATA;
    }
}

async function createDatabase() {
    if (supportsFileSystem) {
        try {
            const handle = await window.showSaveFilePicker({
                types: [{ description: 'KVLTXRE Database', accept: { 'application/json': ['.json'] } }],
                suggestedName: 'kvltxre_data.json',
            });
            fileHandle = handle;
            appData = JSON.parse(JSON.stringify(INITIAL_DATA));
            await saveData(true); // Initial save
            switchScreen('dashboard');
        } catch (err) {
            console.warn("Create Cancelled", err);
        }
    } else {
        // Fallback: Just start in memory
        appData = JSON.parse(JSON.stringify(INITIAL_DATA));
        fileHandle = null; // No handle in legacy mode
        switchScreen('dashboard');
        alert("SYSTEM INITIALIZED IN MOBILE MODE.\nREMEMBER TO SAVE OFTEN (FILE DOWNLOAD).");
    }
}

async function saveData(silent = false) {
    if (!appData) return;
    appData.meta.lastSaved = new Date().toISOString();
    const jsonString = JSON.stringify(appData, null, 2);
    
    if (supportsFileSystem && fileHandle) {
        // Direct Write
        try {
            const writable = await fileHandle.createWritable();
            await writable.write(jsonString);
            await writable.close();
        } catch (err) {
            console.error("Save Failed", err);
            alert("WRITE ERROR: PERMISSION DENIED OR FILE LOCKED");
        }
    } else {
        // Legacy/Mobile Download
        if (!silent) {
            const blob = new Blob([jsonString], {type: 'application/json'});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kvltxre_db_${new Date().toISOString().slice(0,10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    }
    
    updateFooter();
    renderMetrics();
}

// --- UI Rendering ---

function switchScreen(screenName) {
    Object.values(screens).forEach(el => {
        el.classList.add('screen-hidden');
        el.classList.remove('screen-active');
    });
    
    if (screenName === 'dashboard') {
        screens.dashboard.classList.remove('screen-hidden');
        screens.dashboard.classList.add('screen-active');
        
        // Update connection status in header
        const statusEl = document.getElementById('connection-status');
        if (fileHandle) {
            statusEl.innerText = "LINKED";
            statusEl.className = "text-[10px] md:text-xs font-mono text-accent";
        } else {
            statusEl.innerText = "LOCAL (UNSAVED)";
            statusEl.className = "text-[10px] md:text-xs font-mono text-orange-500 animate-pulse";
            
            // Auto-trigger save prompt only once for mobile if needed, or add a dedicated save button
            // Adding a manual save button to the footer for mobile mode visibility
            addManualSaveButton();
        }

        renderDashboard();
    } else {
        screens.intro.classList.remove('screen-hidden');
        screens.intro.classList.add('screen-active');
    }
}

function addManualSaveButton() {
    // Check if button already exists to prevent dupes
    if (document.getElementById('btn-manual-save')) return;

    const footer = document.querySelector('header div:last-child');
    const saveBtn = document.createElement('button');
    saveBtn.id = "btn-manual-save";
    saveBtn.className = "ml-4 p-2 bg-accent/20 border border-accent/50 rounded-full text-accent hover:bg-accent hover:text-white transition-all";
    saveBtn.innerHTML = `<i data-lucide="save" class="w-4 h-4"></i>`;
    saveBtn.title = "Download Database";
    saveBtn.onclick = () => saveData(false);
    
    footer.appendChild(saveBtn);
    lucide.createIcons();
}

function renderDashboard() {
    renderMetrics();
    renderTagFilters();
    renderProjectList();
    updateFooter();
    lucide.createIcons();
}

function updateFooter() {
    document.getElementById('footer-path').innerText = `UPDATED: ${new Date(appData.meta.lastSaved).toLocaleTimeString()}`;
    const size = new Blob([JSON.stringify(appData)]).size;
    document.getElementById('footer-mem').innerText = size > 1024 ? `${(size/1024).toFixed(1)} KB` : `${size} B`;
}

function renderMetrics() {
    const total = appData.projects.length;
    const active = appData.projects.filter(p => p.status === 'WIP').length;
    const sold = appData.projects.filter(p => p.status === 'SOLD' || p.status === 'DONE').length;

    // Card Helper
    const createCard = (label, val, sub) => `
        <span class="text-[10px] uppercase tracking-widest text-gray-500 font-bold group-hover:text-accent transition-colors">${label}</span>
        <div class="flex items-end justify-between mt-auto mb-1">
            <span class="font-sans text-3xl font-bold text-white tracking-tighter">${val}</span>
        </div>
        <div class="w-full h-[2px] bg-white/5 mt-2 mb-2 group-hover:bg-accent transition-colors rounded-full"></div>
        <span class="text-[9px] text-gray-600 uppercase font-mono">${sub}</span>
    `;

    document.getElementById('metric-total').innerHTML = createCard('Total', total, 'DATABASE SIZE');
    document.getElementById('metric-active').innerHTML = createCard('Active', active, 'IN PRODUCTION');
    document.getElementById('metric-sold').innerHTML = createCard('Finished', sold, 'ARCHIVED');

    renderActivityChart();
}

function renderActivityChart() {
    const container = document.getElementById('analytics-bars');
    container.innerHTML = '';
    
    // Initialize 12 buckets for last 12 months
    const now = new Date();
    const buckets = new Array(12).fill(0);
    const labels = [];
    
    // Create labels (e.g. Jan, Feb)
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(d.toLocaleString('default', { month: 'short' }));
    }

    // Populate buckets
    appData.projects.forEach(p => {
        const d = new Date(p.updatedAt);
        const diffMonths = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
        if (diffMonths >= 0 && diffMonths < 12) {
            buckets[11 - diffMonths]++; // 11 is current month
        }
    });

    // Normalize for height (max height 100%)
    const max = Math.max(...buckets, 1); // Avoid div by zero
    
    // Total updates in period
    const totalUpdates = buckets.reduce((a, b) => a + b, 0);
    document.getElementById('activity-total').innerText = `${totalUpdates} UPDATES`;

    buckets.forEach((count, i) => {
        const height = (count / max) * 100;
        const bar = document.createElement('div');
        bar.className = "flex-1 bg-surface border border-transparent hover:border-accent hover:bg-accent/20 transition-all duration-300 rounded-t-sm relative group";
        bar.style.height = `${Math.max(height, 10)}%`; // Min 10% height for visuals
        
        // Tooltip
        bar.title = `${labels[i]}: ${count} projects`;
        
        // Label on hover (optional via CSS/Title, but keeping simple)
        container.appendChild(bar);
    });
}

function renderTagFilters() {
    const container = document.getElementById('tag-filter-container');
    // Keep the label, clear rest
    const label = container.firstElementChild;
    container.innerHTML = '';
    container.appendChild(label);

    // Collect all unique tags
    const allTags = new Set();
    appData.projects.forEach(p => p.tags && p.tags.forEach(t => allTags.add(t)));
    
    Array.from(allTags).sort().forEach(tag => {
        const btn = document.createElement('button');
        const isActive = activeTags.has(tag);
        btn.className = `shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-200 border ${
            isActive 
            ? 'bg-accent border-accent text-white shadow-lg shadow-accent/20' 
            : 'bg-surface border-border text-gray-500 hover:border-gray-500 hover:text-white'
        }`;
        btn.innerText = tag;
        btn.onclick = () => {
            if (activeTags.has(tag)) activeTags.delete(tag);
            else activeTags.add(tag);
            renderTagFilters(); // Re-render to update visual state
            renderProjectList(); // Filter list
        };
        container.appendChild(btn);
    });

    if (activeTags.size > 0) {
        const clearBtn = document.createElement('button');
        clearBtn.className = "ml-auto text-[10px] text-accent hover:text-white flex items-center gap-1 uppercase shrink-0 font-bold tracking-wider";
        clearBtn.innerHTML = `<span>Clear</span>`;
        clearBtn.onclick = () => {
            activeTags.clear();
            renderTagFilters();
            renderProjectList();
        };
        container.appendChild(clearBtn);
    }
}

function renderProjectList() {
    const list = document.getElementById('project-list');
    list.innerHTML = '';

    const filtered = appData.projects.filter(p => {
        if (activeTags.size === 0) return true;
        if (!p.tags) return false;
        for (let tag of activeTags) {
            if (!p.tags.includes(tag)) return false;
        }
        return true;
    });

    // Sort by Date Desc
    filtered.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    if (filtered.length === 0) {
        list.innerHTML = `<div class="flex flex-col items-center justify-center h-64 border border-dashed border-border rounded-xl text-gray-600 font-mono text-xs"><i data-lucide="ghost" class="w-8 h-8 mb-2 opacity-50"></i>NO SEQUENCES FOUND</div>`;
        lucide.createIcons();
        return;
    }

    filtered.forEach(p => {
        const el = document.createElement('div');
        // Mobile: Flex Column, Desktop: Grid
        el.className = "group relative flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-4 items-start md:items-center px-4 md:px-5 py-4 bg-surface/40 hover:bg-surface border border-transparent hover:border-accent/30 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-black/50";
        
        // Status Map
        const statusMap = {
            'WIP': { label: 'WIP', color: 'text-gray-400', dot: 'bg-gray-500', bar: 'bg-gray-700', width: '40%' },
            'DONE': { label: 'DONE', color: 'text-accent', dot: 'bg-accent', bar: 'bg-accent', width: '100%' },
            'HOLD': { label: 'HOLD', color: 'text-orange-500', dot: 'bg-orange-500', bar: 'bg-orange-600', width: '10%' },
            'SOLD': { label: 'SOLD', color: 'text-red-500', dot: 'bg-red-500', bar: 'bg-red-500', width: '100%' }
        };
        
        const s = statusMap[p.status] || statusMap['WIP'];

        const tagsHtml = (p.tags || []).slice(0, 3).map(t => 
            `<span class="text-[9px] px-2 py-0.5 rounded-md bg-white/5 text-gray-400 border border-white/5 font-mono uppercase">${t}</span>`
        ).join('');
        
        const extraTags = (p.tags || []).length > 3 ? `<span class="text-[9px] text-gray-600 px-1">+${p.tags.length - 3}</span>` : '';

        // Capitalize Type
        const typeLabel = p.type.toUpperCase();

        el.innerHTML = `
            <!-- Name & Tags -->
            <div class="w-full md:w-auto md:col-span-4 flex flex-col justify-center space-y-1.5 pl-1">
                <span class="text-base md:text-sm font-bold text-gray-100 group-hover:text-white truncate font-sans tracking-tight">${p.name}</span>
                <div class="flex flex-wrap gap-1 items-center">${tagsHtml || ''} ${extraTags}</div>
            </div>

            <!-- Type -->
            <div class="w-full md:w-auto md:col-span-2 flex items-center justify-between md:block">
                <span class="md:hidden text-[10px] font-bold text-gray-600 uppercase tracking-widest">Class</span>
                <span class="px-2 py-1 text-[9px] font-bold uppercase border border-border text-gray-400 bg-[#121212] rounded tracking-wider">${typeLabel}</span>
            </div>

            <!-- Meta (BPM/Key) -->
            <div class="w-full md:w-auto md:col-span-2 flex items-center gap-4 md:flex-col md:items-start md:gap-0 font-mono text-xs text-gray-400">
                <div class="flex items-center gap-2 md:hidden">
                     <span class="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Data</span>
                </div>
                <div class="flex gap-3 md:flex-col md:gap-0">
                    <span class="text-gray-300 font-bold">${p.bpm} <span class="text-gray-600 font-normal">BPM</span></span>
                    <span class="text-accent text-[10px]">${p.key}</span>
                </div>
            </div>

            <!-- Status -->
            <div class="w-full md:w-auto md:col-span-2">
                <div class="flex items-center justify-between md:justify-start space-x-2 mb-1.5">
                    <span class="md:hidden text-[10px] font-bold text-gray-600 uppercase tracking-widest">Signal</span>
                    <div class="flex items-center space-x-2">
                        <div class="w-1.5 h-1.5 rounded-full ${s.dot} shadow-[0_0_5px_currentColor]"></div>
                        <span class="text-[10px] font-bold tracking-widest ${s.color}">${s.label}</span>
                    </div>
                </div>
                <div class="w-full md:w-16 h-1 bg-[#121212] rounded-full overflow-hidden">
                    <div class="h-full ${s.bar}" style="width: ${s.width}"></div>
                </div>
            </div>

            <!-- Actions (Absolute on Mobile, Grid on Desktop) -->
            <div class="absolute top-4 right-4 md:static md:col-span-2 flex justify-end items-center space-x-1">
                <button class="btn-edit p-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg transition-colors"><i data-lucide="edit-2" class="w-4 h-4"></i></button>
                <button class="btn-delete p-2 text-gray-600 hover:text-accent hover:bg-accent/10 rounded-lg transition-colors"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
            </div>
        `;

        // Bind events
        el.querySelector('.btn-edit').onclick = (e) => { e.stopPropagation(); openModal(p); };
        el.querySelector('.btn-delete').onclick = (e) => { e.stopPropagation(); deleteProject(p.id); };

        // Card click opens edit
        el.onclick = (e) => {
            // Only if not clicking button
            if(!e.target.closest('button')) openModal(p);
        }

        list.appendChild(el);
    });
    
    lucide.createIcons();
}

// --- Modal Logic ---

function openModal(project = null) {
    const modal = screens.modal;
    modal.classList.remove('screen-hidden');
    
    const isEdit = !!project;
    document.getElementById('modal-title').innerText = isEdit ? 'Modify Sequence' : 'Initialize Sequence';
    document.getElementById('modal-id').innerText = isEdit ? `ID: ${project.id.slice(0,8)}` : 'ID: NEW_ENTRY';
    
    // Fill form
    document.getElementById('input-id').value = isEdit ? project.id : '';
    document.getElementById('input-name').value = isEdit ? project.name : '';
    document.getElementById('input-bpm').value = isEdit ? project.bpm : 140;
    document.getElementById('input-key').value = isEdit ? project.key : 'Cmin';
    document.getElementById('input-type').value = isEdit ? project.type : 'beat';
    document.getElementById('input-status').value = isEdit ? project.status : 'WIP';
    document.getElementById('input-notes').value = isEdit ? (project.notes || '') : '';

    // Tags
    tempTags = isEdit ? [...(project.tags || [])] : [];
    renderModalTags();
}

function closeModal() {
    screens.modal.classList.add('screen-hidden');
}

function renderModalTags() {
    const container = document.getElementById('tags-container');
    const input = document.getElementById('input-tag');
    // Remove all spans
    const spans = container.querySelectorAll('span');
    spans.forEach(s => s.remove());

    // Re-add spans before input
    tempTags.forEach(tag => {
        const span = document.createElement('span');
        span.className = "bg-accent/10 text-accent border border-accent/20 px-3 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-2 uppercase";
        span.innerHTML = `${tag} <button type="button" class="hover:text-white transition-colors"><i data-lucide="x" class="w-3 h-3"></i></button>`;
        span.querySelector('button').onclick = () => removeTagFromModal(tag);
        container.insertBefore(span, input);
    });
    
    lucide.createIcons();
}

function addTagToModal(tag) {
    // Normal capitalization (First letter upper)
    const t = tag.trim().toUpperCase();
    if (t && !tempTags.includes(t)) {
        tempTags.push(t);
        renderModalTags();
    }
}

function removeTagFromModal(tag) {
    tempTags = tempTags.filter(t => t !== tag);
    renderModalTags();
}

function saveProjectFromModal() {
    const name = document.getElementById('input-name').value;
    if (!name) return alert("Designation Required");

    const id = document.getElementById('input-id').value;
    const isEdit = !!id;

    const newProject = {
        id: isEdit ? id : crypto.randomUUID(),
        name: name,
        type: document.getElementById('input-type').value,
        status: document.getElementById('input-status').value,
        bpm: Number(document.getElementById('input-bpm').value),
        key: document.getElementById('input-key').value,
        updatedAt: new Date().toISOString(),
        tags: tempTags,
        notes: document.getElementById('input-notes').value
    };

    if (isEdit) {
        const idx = appData.projects.findIndex(p => p.id === id);
        if (idx > -1) appData.projects[idx] = newProject;
    } else {
        appData.projects.push(newProject);
    }

    saveData(true); // Auto save to memory/handle, don't prompt download immediately on edit
    closeModal();
    renderDashboard();
}

function deleteProject(id) {
    if (!confirm("Confirm Deletion?")) return;
    appData.projects = appData.projects.filter(p => p.id !== id);
    saveData(true);
    renderDashboard();
}