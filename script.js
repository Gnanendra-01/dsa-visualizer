/**
 * DSA Visualizer - Main Application Script
 * Handles tab navigation, initialization, and coordination between visualizers
 */

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Sleep function for animation delays
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} - Resolves after specified milliseconds
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Map speed value (1-100) to animation delay (2000-20ms)
 * Higher speed = lower delay, multiplied by 20 for slower animation
 */
function getDelay(speedValue) {
    return (101 - speedValue) * 20;
}

// ============================================
// THEME MANAGEMENT
// ============================================

const themeToggleBtn = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;
let sortingVisualizer;
let graphVisualizer;
let treeVisualizer;

// Initialize theme on page load (default to light mode)
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.remove('light-mode');
        themeToggleBtn.setAttribute('aria-label', 'Switch to light theme');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.add('light-mode');
        themeToggleBtn.setAttribute('aria-label', 'Switch to dark theme');
        localStorage.setItem('theme', 'light');
    }
    if (typeof graphVisualizer !== 'undefined') graphVisualizer.draw();
    if (typeof treeVisualizer !== 'undefined') treeVisualizer.draw();
}

function toggleTheme() {
    const currentTheme = localStorage.getItem('theme') || (document.body.classList.contains('light-mode') ? 'light' : 'dark');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
}

themeToggleBtn.addEventListener('click', toggleTheme);

// Initialize theme when page loads
initializeTheme();

// ============================================
// NAVIGATION
// ============================================

const navTabs = document.querySelectorAll('.nav-tab');
const navSections = document.querySelectorAll('.visualizer-section');

navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Update active tab
        navTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        navTabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));

        // Update active section
        const sectionId = tab.dataset.tab;
        navSections.forEach(section => {
            if (section.id === sectionId) {
                section.classList.add('active');
            } else {
                section.classList.remove('active');
            }
        });
        if (sectionId === 'graph' && graphVisualizer) graphVisualizer.resizeCanvas();
        if (sectionId === 'tree' && treeVisualizer) treeVisualizer.resizeCanvas();
    });
});

// ============================================
// SORTING VISUALIZER
// ============================================

class SortingVisualizer {
    constructor() {
        this.array = [];
        this.isRunning = false;
        this.isPaused = false;
        this.comparisons = 0;
        this.swaps = 0;
        this.algorithm = 'bubble';

        // UI Elements
        this.barsContainer = document.getElementById('bars-container');
        this.algorithmSelect = document.getElementById('algorithm-select');
        this.arraySizeSlider = document.getElementById('array-size-slider');
        this.speedSlider = document.getElementById('speed-slider');
        this.generateBtn = document.getElementById('generate-btn');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.comparisonCount = document.getElementById('comparison-count');
        this.swapCount = document.getElementById('swap-count');
        this.sortStatus = document.getElementById('sort-status');
        this.algoInfo = document.getElementById('algo-pseudocode');
        this.arraySizeValue = document.getElementById('array-size-value');
        this.speedValue = document.getElementById('speed-value');

        this.initEventListeners();
        this.generateArray();
    }

    initEventListeners() {
        this.generateBtn.addEventListener('click', () => this.generateArray());
        this.startBtn.addEventListener('click', () => this.startSorting());
        this.pauseBtn.addEventListener('click', () => this.pauseSorting());
        this.resumeBtn.addEventListener('click', () => this.resumeSorting());
        this.resetBtn.addEventListener('click', () => this.resetSorting());

        this.algorithmSelect.addEventListener('change', (e) => {
            this.algorithm = e.target.value;
            this.updateAlgorithmInfo();
        });

        this.arraySizeSlider.addEventListener('input', (e) => {
            this.arraySizeValue.textContent = e.target.value;
        });

        this.speedSlider.addEventListener('input', (e) => {
            this.speedValue.textContent = e.target.value;
        });

        this.updateAlgorithmInfo();
    }

    generateArray() {
        const size = parseInt(this.arraySizeSlider.value);
        this.array = Array.from({ length: size }, () => Math.random() * 100);
        this.comparisons = 0;
        this.swaps = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.render();
        this.updateStats();
        this.resetButtons();
        this.sortStatus.textContent = 'Ready';
    }

    render() {
        this.barsContainer.innerHTML = '';
        const maxValue = Math.max(...this.array);

        this.array.forEach((value, index) => {
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.height = (value / maxValue) * 100 + '%';
            bar.style.flex = 1;

            const valueSpan = document.createElement('span');
            valueSpan.className = 'bar-value';
            valueSpan.textContent = Math.round(value);
            bar.title = `Value: ${Math.round(value)}`;
            valueSpan.hidden = this.array.length > 40;

            bar.appendChild(valueSpan);
            this.barsContainer.appendChild(bar);
        });
    }

    updateStats() {
        this.comparisonCount.textContent = this.comparisons;
        this.swapCount.textContent = this.swaps;
    }

    updateAlgorithmInfo() {
        const pseudocodes = {
            bubble: `Bubble Sort Algorithm:
procedure bubbleSort(array)
    n = length of array
    for i = 0 to n-1
        for j = 0 to n-i-2
            if array[j] > array[j+1]
                swap(array[j], array[j+1])
time complexity: O(n²)
space complexity: O(1)`,
            
            selection: `Selection Sort Algorithm:
procedure selectionSort(array)
    n = length of array
    for i = 0 to n-1
        minIndex = i
        for j = i+1 to n
            if array[j] < array[minIndex]
                minIndex = j
        swap(array[i], array[minIndex])
time complexity: O(n²)
space complexity: O(1)`,
            
            insertion: `Insertion Sort Algorithm:
procedure insertionSort(array)
    for i = 1 to length of array
        key = array[i]
        j = i - 1
        while j >= 0 and array[j] > key
            array[j+1] = array[j]
            j = j - 1
        array[j+1] = key
time complexity: O(n²)
space complexity: O(1)`,
            
            quick: `Quick Sort Algorithm:
procedure quickSort(array, low, high)
    if low < high
        pi = partition(array, low, high)
        quickSort(array, low, pi-1)
        quickSort(array, pi+1, high)
time complexity: O(n log n) avg, O(n²) worst
space complexity: O(log n)`
        };

        this.algoInfo.textContent = pseudocodes[this.algorithm];
        const complexity = {
            bubble: ['O(n²)', 'O(1)'],
            selection: ['O(n²)', 'O(1)'],
            insertion: ['O(n²)', 'O(1)'],
            quick: ['O(n log n) average · O(n²) worst', 'O(log n)']
        }[this.algorithm];
        document.getElementById('time-complexity').textContent = `Time ${complexity[0]}`;
        document.getElementById('space-complexity').textContent = `Space ${complexity[1]}`;
    }

    async startSorting() {
        if (this.isRunning || this.array.length === 0) return;

        this.isRunning = true;
        this.isPaused = false;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.generateBtn.disabled = true;
        this.arraySizeSlider.disabled = true;
        this.algorithmSelect.disabled = true;
        this.sortStatus.textContent = 'Sorting...';

        const sortFunction = window[this.algorithm + 'Sort'];
        if (sortFunction) {
            await sortFunction.call(this, [...this.array]);
        }

        // Only mark as complete if sorting wasn't interrupted by reset
        if (this.isRunning) {
            this.isRunning = false;
            this.markAllSorted();
            this.resetButtons();
            this.sortStatus.textContent = 'Complete!';
        } else {
            this.resetButtons();
        }
    }

    pauseSorting() {
        this.isPaused = true;
        this.pauseBtn.disabled = true;
        this.resumeBtn.disabled = false;
        this.sortStatus.textContent = 'Paused';
    }

    resumeSorting() {
        this.isPaused = false;
        this.resumeBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.sortStatus.textContent = 'Sorting...';
    }

    resetSorting() {
        this.isRunning = false;
        this.isPaused = false;
        this.generateArray();
    }

    resetButtons() {
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.resumeBtn.disabled = true;
        this.generateBtn.disabled = false;
        this.arraySizeSlider.disabled = false;
        this.algorithmSelect.disabled = false;
    }

    markAllSorted() {
        const bars = document.querySelectorAll('.bar');
        bars.forEach(bar => {
            bar.classList.remove('active', 'compared');
            bar.classList.add('sorted');
        });
    }

    async waitIfPaused() {
        while (this.isPaused) {
            await sleep(100);
        }
    }

    updateBar(index, state) {
        const bars = document.querySelectorAll('.bar');
        bars[index].className = 'bar';
        if (state === 'active') bars[index].classList.add('swapping');
        else if (state === 'compared') bars[index].classList.add('comparing');
        else if (state === 'sorted') bars[index].classList.add('sorted');
    }

    highlightBars(indices, state) {
        indices.forEach(i => this.updateBar(i, state));
    }
}

// ============================================
// GRAPH VISUALIZER
// ============================================

class GraphVisualizer {
    constructor() {
        this.nodes = [];
        this.edges = [];
        this.selectedNode = null;
        this.isAddingMode = false;
        this.isRunning = false;

        // UI Elements
        this.canvas = document.getElementById('graph-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.algorithmSelect = document.getElementById('graph-algorithm-select');
        this.speedSlider = document.getElementById('graph-speed-slider');
        this.addNodeBtn = document.getElementById('add-node-btn');
        this.startBtn = document.getElementById('start-traversal-btn');
        this.clearBtn = document.getElementById('clear-graph-btn');
        this.nodeCount = document.getElementById('node-count');
        this.edgeCount = document.getElementById('edge-count');
        this.graphStatus = document.getElementById('graph-status');
        this.traversalOrderDisplay = document.getElementById('graph-traversal-order');
        this.traversalOrder = [];
        this.speedValue = document.getElementById('graph-speed-value');

        this.nodeRadius = 30;
        this.initEventListeners();
        this.resizeCanvas();
        this.draw();
    }

    initEventListeners() {
        this.addNodeBtn.addEventListener('click', () => this.toggleAddMode());
        this.startBtn.addEventListener('click', () => this.startTraversal());
        this.clearBtn.addEventListener('click', () => this.clearGraph());
        this.canvas.addEventListener('click', (e) => this.canvasClick(e));
        this.canvas.addEventListener('mousemove', (e) => this.canvasMouseMove(e));
        this.speedSlider.addEventListener('input', (e) => {
            this.speedValue.textContent = e.target.value;
        });
        window.addEventListener('resize', () => this.resizeCanvas());
        document.fonts.ready.then(() => this.draw());
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = Math.round(rect.width * dpr);
        this.canvas.height = Math.round(rect.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.draw();
    }

    toggleAddMode() {
        this.isAddingMode = !this.isAddingMode;
        this.addNodeBtn.textContent = this.isAddingMode ? 'Adding Nodes... (Click canvas)' : 'Add Node';
        this.addNodeBtn.classList.toggle('btn-primary');
        this.addNodeBtn.classList.toggle('btn-warning');
        this.canvas.style.cursor = this.isAddingMode ? 'crosshair' : 'default';
    }

    canvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        // Account for canvas CSS size vs actual resolution
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        console.log(`Canvas click at (${x.toFixed(2)}, ${y.toFixed(2)})`);

        if (this.isAddingMode) {
            this.addNode(x, y);
            console.log(`Node added at (${x.toFixed(2)}, ${y.toFixed(2)})`);
            return;
        }

        const clickedNode = this.getNodeAt(x, y);
        console.log(`Clicked node: ${clickedNode ? 'Node ' + clickedNode.id : 'None'}, Selected node: ${this.selectedNode ? 'Node ' + this.selectedNode.id : 'None'}`);
        
        if (clickedNode) {
            if (this.selectedNode === null) {
                // First node selected
                this.selectedNode = clickedNode;
                this.graphStatus.textContent = 'Node ' + clickedNode.id + ' selected. Click another node to create edge, or click it again to deselect.';
                this.draw();
            } else if (this.selectedNode === clickedNode) {
                // Clicking same node - deselect it
                this.selectedNode = null;
                this.graphStatus.textContent = 'Node deselected. Click a node to select.';
                this.draw();
            } else {
                // Different node selected - create edge
                this.addEdge(this.selectedNode, clickedNode);
                this.graphStatus.textContent = 'Edge created between nodes ' + this.selectedNode.id + ' and ' + clickedNode.id;
                this.selectedNode = null;
                this.draw();
            }
        } else {
            // Clicked empty space - deselect
            this.selectedNode = null;
            this.graphStatus.textContent = 'Ready. Click a node to select.';
            this.draw();
        }
    }

    canvasMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        // Account for canvas CSS size vs actual resolution (same scaling as canvasClick)
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.draw();

        if (this.isAddingMode) {
            // Show preview circle for node placement
            this.ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--accent').trim();
            this.ctx.globalAlpha = 0.25;
            this.ctx.beginPath();
            this.ctx.arc(x, y, this.nodeRadius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1;
        } else if (this.selectedNode) {
            // Show preview line from selected node to mouse when edge-adding mode
            this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent').trim();
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(this.selectedNode.x, this.selectedNode.y);
            this.ctx.lineTo(x, y);
            this.ctx.stroke();
            this.ctx.setLineDash([]);

            // Show circle at cursor to preview node detection
            const hoveredNode = this.getNodeAt(x, y);
            if (hoveredNode && hoveredNode !== this.selectedNode) {
                this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--selected').trim();
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                this.ctx.arc(hoveredNode.x, hoveredNode.y, this.nodeRadius + 12, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        } else {
            const hoveredNode = this.getNodeAt(x, y);
            if (hoveredNode) {
                this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--compare').trim();
                this.ctx.lineWidth = 2.5;
                this.ctx.beginPath();
                this.ctx.arc(hoveredNode.x, hoveredNode.y, this.nodeRadius + 7, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        }
    }

    addNode(x, y) {
        const newNode = {
            id: this.nodes.length,
            x,
            y,
            visited: false,
            color: getComputedStyle(document.body).getPropertyValue('--accent').trim()
        };
        this.nodes.push(newNode);
        this.updateStats();
        this.draw();
    }

    addEdge(fromNode, toNode) {
        console.log(`Attempting to create edge from Node ${fromNode.id} to Node ${toNode.id}`);
        
        if (this.edgeExists(fromNode, toNode)) {
            console.log(`Edge already exists between Node ${fromNode.id} and Node ${toNode.id}`);
            this.graphStatus.textContent = 'Edge already exists between nodes ' + fromNode.id + ' and ' + toNode.id;
            return;
        }
        
        const edge = { from: fromNode, to: toNode };
        this.edges.push(edge);
        console.log(`Edge created successfully. Total edges: ${this.edges.length}`, edge);
        this.updateStats();
        this.draw();  // Redraw to show new edge
    }

    edgeExists(from, to) {
        return this.edges.some(e => 
            (e.from === from && e.to === to) || 
            (e.from === to && e.to === from)
        );
    }

    getNodeAt(x, y) {
        return this.nodes.find(node => {
            const dx = node.x - x;
            const dy = node.y - y;
            return Math.sqrt(dx * dx + dy * dy) <= this.nodeRadius;
        });
    }

    updateStats() {
        this.nodeCount.textContent = this.nodes.length;
        this.edgeCount.textContent = this.edges.length;
    }

    recordVisit(node) {
        this.traversalOrder.push(node.id);
        this.traversalOrderDisplay.textContent = this.traversalOrder.join(' → ');
    }

    draw() {
        if (!this.canvas.clientWidth || !this.canvas.clientHeight) return;
        const css = getComputedStyle(document.body);
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;
        this.ctx.fillStyle = css.getPropertyValue('--panel').trim();
        this.ctx.fillRect(0, 0, width, height);

        if (!this.nodes.length) {
            this.ctx.fillStyle = css.getPropertyValue('--muted').trim();
            this.ctx.font = '400 14px "DM Sans", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText("Click 'Add node', then click here to place nodes", width / 2, height / 2);
        }

        // Draw edges first (so they appear behind nodes)
        if (this.edges && this.edges.length > 0) {
            this.edges.forEach(edge => {
                if (edge && edge.from && edge.to) {
                    // Create gradient for edge
                    this.ctx.strokeStyle = css.getPropertyValue('--border').trim();
                    this.ctx.lineWidth = 1.5;
                    this.ctx.lineCap = 'round';
                    this.ctx.lineJoin = 'round';
                    this.ctx.beginPath();
                    this.ctx.moveTo(edge.from.x, edge.from.y);
                    this.ctx.lineTo(edge.to.x, edge.to.y);
                    this.ctx.stroke();

                }
            });
        }

        // Draw nodes
        this.nodes.forEach(node => {
            let color = css.getPropertyValue('--accent').trim();
            if (node.visited) color = css.getPropertyValue('--visited').trim();
            if (this.selectedNode === node) color = css.getPropertyValue('--selected').trim();
            
            // Draw node shadow for depth
            // Draw main node circle
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, this.nodeRadius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Add outer glow ring
            this.ctx.strokeStyle = css.getPropertyValue('--border').trim();
            this.ctx.lineWidth = 1.5;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, this.nodeRadius + 6, 0, Math.PI * 2);
            this.ctx.stroke();

            // Add selection border
            if (this.selectedNode === node) {
                this.ctx.strokeStyle = css.getPropertyValue('--selected').trim();
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                this.ctx.arc(node.x, node.y, this.nodeRadius + 10, 0, Math.PI * 2);
                this.ctx.stroke();
            }

            // Draw node ID
            this.ctx.fillStyle = css.getPropertyValue('--text').trim();
            this.ctx.font = '500 15px "JetBrains Mono", monospace';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(node.id, node.x, node.y);
        });
    }

    drawArrow(fromX, fromY, toX, toY) {
        const headlen = 9;
        const angle = Math.atan2(toY - fromY, toX - fromX);

        // Calculate arrow position
        const endX = toX - Math.cos(angle) * (this.nodeRadius + 10);
        const endY = toY - Math.sin(angle) * (this.nodeRadius + 10);

        const color = getComputedStyle(document.body).getPropertyValue('--muted').trim();
        this.ctx.strokeStyle = color;
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(endX - headlen * Math.cos(angle - Math.PI / 6), endY - headlen * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(endX, endY);
        this.ctx.lineTo(endX - headlen * Math.cos(angle + Math.PI / 6), endY - headlen * Math.sin(angle + Math.PI / 6));
        this.ctx.stroke();
    }

    clearGraph() {
        this.nodes = [];
        this.edges = [];
        this.selectedNode = null;
        this.traversalOrder = [];
        this.traversalOrderDisplay.textContent = '--';
        this.isAddingMode = false;
        this.addNodeBtn.textContent = 'Add Node';
        this.addNodeBtn.classList.add('btn-primary');
        this.addNodeBtn.classList.remove('btn-warning');
        this.canvas.style.cursor = 'default';
        this.updateStats();
        this.draw();
        this.graphStatus.textContent = 'Ready';
    }

    async startTraversal() {
        if (this.nodes.length === 0 || this.isRunning) return;
        
        // Allow user to select start node or use first node
        let startNode = this.selectedNode || this.nodes[0];
        
        this.isRunning = true;
        this.traversalOrder = [];
        this.traversalOrderDisplay.textContent = '--';
        this.graphStatus.textContent = 'Traversing...';
        this.startBtn.disabled = true;

        // Reset visited status
        this.nodes.forEach(node => node.visited = false);

        const algorithm = this.algorithmSelect.value;

        try {
            if (algorithm === 'bfs') {
                await window.bfsTraversal.call(this, startNode);
            } else if (algorithm === 'dfs') {
                await window.dfsTraversal.call(this, startNode);
            }
        } catch (error) {
            console.error('Traversal error:', error);
            this.graphStatus.textContent = 'Error during traversal';
        }

        this.isRunning = false;
        this.graphStatus.textContent = 'Traversal Complete!';
        this.startBtn.disabled = false;
        this.selectedNode = null;  // Clear selection after traversal
        this.draw();
    }
}

// ============================================
// TREE VISUALIZER
// ============================================

class TreeVisualizer {
    constructor() {
        this.root = null;
        this.isRunning = false;
        this.traversalSequence = [];

        // UI Elements
        this.canvas = document.getElementById('tree-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.algorithmSelect = document.getElementById('tree-algorithm-select');
        this.speedSlider = document.getElementById('tree-speed-slider');
        this.generateBtn = document.getElementById('generate-tree-btn');
        this.startBtn = document.getElementById('start-traversal-tree-btn');
        this.resetBtn = document.getElementById('reset-tree-btn');
        this.nodesVisited = document.getElementById('tree-visited');
        this.treeStatus = document.getElementById('tree-status');
        this.sequenceDisplay = document.getElementById('traversal-sequence');
        this.speedValue = document.getElementById('tree-speed-value');
        this.algoDescription = document.getElementById('tree-algo-description');

        this.nodeRadius = 25;
        this.initEventListeners();
        this.resizeCanvas();
        this.updateAlgorithmDescription();
        document.fonts.ready.then(() => this.draw());
        this.generateTree();
    }

    initEventListeners() {
        this.generateBtn.addEventListener('click', () => this.generateTree());
        this.startBtn.addEventListener('click', () => this.startTraversal());
        this.resetBtn.addEventListener('click', () => this.resetTree());
        this.algorithmSelect.addEventListener('change', () => this.updateAlgorithmDescription());
        this.speedSlider.addEventListener('input', (e) => {
            this.speedValue.textContent = e.target.value;
        });
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = Math.round(rect.width * dpr);
        this.canvas.height = Math.round(rect.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.draw();
    }

    generateTree() {
        this.traversalSequence = [];
        this.sequenceDisplay.textContent = '--';
        this.nodesVisited.textContent = '0';
        this.treeStatus.textContent = 'Ready';

        // Generate random unique values for tree
        const values = this.generateRandomValues(12, 1, 100);
        this.root = null;

        values.forEach(val => {
            this.root = this.insert(this.root, val);
        });

        this.draw();
    }

    generateRandomValues(count, min, max) {
        const values = new Set();
        while (values.size < count) {
            values.add(Math.floor(Math.random() * (max - min + 1)) + min);
        }
        return Array.from(values);
    }

    insert(node, value) {
        if (node === null) {
            return {
                value,
                left: null,
                right: null,
                visited: false,
                x: 0,
                y: 0
            };
        }

        if (value < node.value) {
            node.left = this.insert(node.left, value);
        } else {
            node.right = this.insert(node.right, value);
        }

        return node;
    }

    draw() {
        if (!this.canvas.clientWidth || !this.canvas.clientHeight) return;
        const css = getComputedStyle(document.body);
        this.ctx.fillStyle = css.getPropertyValue('--panel').trim();
        this.ctx.fillRect(0, 0, this.canvas.clientWidth, this.canvas.clientHeight);

        if (this.root) {
            this.calculatePositions(this.root, this.canvas.clientWidth / 2, 42, this.canvas.clientWidth / 4, Math.max(55, Math.min(76, (this.canvas.clientHeight - 84) / 5)));
            this.drawNode(this.root);
        }
    }

    calculatePositions(node, x, y, offset, levelGap = 70) {
        if (node === null) return;

        node.x = x;
        node.y = y;

        if (node.left) {
            this.calculatePositions(node.left, x - offset, y + levelGap, offset / 2, levelGap);
        }

        if (node.right) {
            this.calculatePositions(node.right, x + offset, y + levelGap, offset / 2, levelGap);
        }
    }

    drawNode(node) {
        if (node === null) return;

        // Draw edges to children
        if (node.left) {
            this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--border').trim();
            this.ctx.lineWidth = 1.5;
            this.ctx.beginPath();
            this.ctx.moveTo(node.x, node.y);
            this.ctx.lineTo(node.left.x, node.left.y);
            this.ctx.stroke();
            this.drawNode(node.left);
        }

        if (node.right) {
            this.ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--border').trim();
            this.ctx.lineWidth = 1.5;
            this.ctx.beginPath();
            this.ctx.moveTo(node.x, node.y);
            this.ctx.lineTo(node.right.x, node.right.y);
            this.ctx.stroke();
            this.drawNode(node.right);
        }

        // Draw node circle
        const css = getComputedStyle(document.body);
        const nodeColor = node.current ? css.getPropertyValue('--compare').trim() : node.visited ? css.getPropertyValue('--visited').trim() : css.getPropertyValue('--accent').trim();
        this.ctx.fillStyle = nodeColor;
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, this.nodeRadius, 0, Math.PI * 2);
        this.ctx.fill();
        if (node.current || node.visited) {
            this.ctx.strokeStyle = node.current ? css.getPropertyValue('--compare').trim() : css.getPropertyValue('--visited').trim();
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, this.nodeRadius + 4, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        // Draw node value
        this.ctx.fillStyle = css.getPropertyValue('--text').trim();
        this.ctx.font = '700 14px "JetBrains Mono", monospace';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(node.value, node.x, node.y);
    }

    async startTraversal() {
        if (!this.root || this.isRunning) return;

        this.isRunning = true;
        this.treeStatus.textContent = 'Traversing...';
        this.startBtn.disabled = true;
        this.generateBtn.disabled = true;

        // Reset visited status
        this.resetVisitedStatus(this.root);
        this.traversalSequence = [];

        const method = this.algorithmSelect.value;

        if (method === 'inorder') {
            await this.inorder(this.root);
        } else if (method === 'preorder') {
            await this.preorder(this.root);
        } else if (method === 'postorder') {
            await this.postorder(this.root);
        }

        this.isRunning = false;
        this.treeStatus.textContent = 'Complete!';
        this.startBtn.disabled = false;
        this.generateBtn.disabled = false;
    }

    resetVisitedStatus(node) {
        if (node === null) return;
        node.visited = false;
        this.resetVisitedStatus(node.left);
        this.resetVisitedStatus(node.right);
    }

    async inorder(node) {
        if (node === null) return;

        await this.inorder(node.left);
        await this.visitNode(node);
        await this.inorder(node.right);
    }

    async preorder(node) {
        if (node === null) return;

        await this.visitNode(node);
        await this.preorder(node.left);
        await this.preorder(node.right);
    }

    async postorder(node) {
        if (node === null) return;

        await this.postorder(node.left);
        await this.postorder(node.right);
        await this.visitNode(node);
    }

    async visitNode(node) {
        node.visited = true;
        node.current = true;
        this.traversalSequence.push(node.value);
        this.draw();
        this.nodesVisited.textContent = this.traversalSequence.length;
        this.sequenceDisplay.textContent = this.traversalSequence.join(' → ');
        await sleep(getDelay(parseInt(this.speedSlider.value)));
        node.current = false;
        this.draw();
    }

    resetTree() {
        this.root = null;
        this.traversalSequence = [];
        this.sequenceDisplay.textContent = '--';
        this.nodesVisited.textContent = '0';
        this.treeStatus.textContent = 'Ready';
        this.draw();
    }

    updateAlgorithmDescription() {
        const method = this.algorithmSelect.value;
        const descriptions = {
            inorder: `<strong>Inorder Traversal (Left → Root → Right)</strong><br><br>
<strong>How it works:</strong><br>
1. Recursively traverse the LEFT subtree<br>
2. Visit the current NODE (output/process)<br>
3. Recursively traverse the RIGHT subtree<br><br>
<strong>Example for tree [50, 30, 70]:</strong><br>
Visit order: 30 → 50 → 70 (sorted order for BST)<br><br>
<strong>Use cases:</strong><br>
• Getting values in sorted order from BST<br>
• In-place tree processing<br>
• Binary search trees exploration`,

            preorder: `<strong>Preorder Traversal (Root → Left → Right)</strong><br><br>
<strong>How it works:</strong><br>
1. Visit the current NODE first (output/process)<br>
2. Recursively traverse the LEFT subtree<br>
3. Recursively traverse the RIGHT subtree<br><br>
<strong>Example for tree [50, 30, 70]:</strong><br>
Visit order: 50 → 30 → 70<br><br>
<strong>Use cases:</strong><br>
• Creating a copy of the tree<br>
• Prefix notation (Polish notation)<br>
• Expression tree evaluation`,

            postorder: `<strong>Postorder Traversal (Left → Right → Root)</strong><br><br>
<strong>How it works:</strong><br>
1. Recursively traverse the LEFT subtree<br>
2. Recursively traverse the RIGHT subtree<br>
3. Visit the current NODE (output/process)<br><br>
<strong>Example for tree [50, 30, 70]:</strong><br>
Visit order: 30 → 70 → 50<br><br>
<strong>Use cases:</strong><br>
• Deleting a tree (safe to delete after visiting children)<br>
• Postfix notation (Reverse Polish notation)<br>
• Computing values bottom-up`
        };

        this.algoDescription.innerHTML = descriptions[method] || 'Select a traversal method';
    }
}

// ============================================
// INITIALIZE VISUALIZERS
// ============================================

window.addEventListener('DOMContentLoaded', () => {
    sortingVisualizer = new SortingVisualizer();
    graphVisualizer = new GraphVisualizer();
    treeVisualizer = new TreeVisualizer();
});
