# 🔧 Customization & Extension Guide

## How to Add New Algorithms

This guide explains how to extend DSA Visualizer with new algorithms.

---

## Adding a New Sorting Algorithm

### Step 1: Create the Algorithm File

Create a new file in `sorting/` folder (e.g., `mergeSort.js`):

```javascript
/**
 * Merge Sort Algorithm
 * Time Complexity: O(n log n)
 * Space Complexity: O(n)
 * 
 * Divide and conquer algorithm that divides array in half,
 * sorts each half, and merges them back together
 */

async function mergeSort(array, low = 0, high = array.length - 1) {
    if (low < high) {
        const mid = Math.floor((low + high) / 2);
        
        // Sort left half
        await mergeSort(array, low, mid);
        
        // Sort right half
        await mergeSort(array, mid + 1, high);
        
        // Merge sorted halves
        await merge(array, low, mid, high);
    }
}

async function merge(array, low, mid, high) {
    const left = array.slice(low, mid + 1);
    const right = array.slice(mid + 1, high + 1);
    let i = 0, j = 0, k = low;

    while (i < left.length && j < right.length) {
        await sortingVisualizer.waitIfPaused();
        
        sortingVisualizer.highlightBars([low + i, mid + 1 + j], 'compared');
        sortingVisualizer.comparisons++;
        sortingVisualizer.updateStats();
        
        await sleep(getDelay(parseInt(sortingVisualizer.speedSlider.value)));

        if (left[i] <= right[j]) {
            array[k++] = left[i++];
        } else {
            array[k++] = right[j++];
            sortingVisualizer.swaps++;
            sortingVisualizer.updateStats();
        }
        
        sortingVisualizer.array = array;
        sortingVisualizer.render();
    }

    // Copy remaining elements
    while (i < left.length) {
        array[k++] = left[i++];
    }
    while (j < right.length) {
        array[k++] = right[j++];
    }
    
    sortingVisualizer.array = array;
    sortingVisualizer.render();
}
```

### Step 2: Add Script Tag to HTML

In `index.html`, add to the scripts section:

```html
<script src="sorting/mergeSort.js"></script>
```

### Step 3: Update Algorithm Selector

Update the dropdown in `index.html`:

```html
<select id="algorithm-select">
    <option value="bubble">Bubble Sort</option>
    <option value="selection">Selection Sort</option>
    <option value="insertion">Insertion Sort</option>
    <option value="quick">Quick Sort</option>
    <option value="merge">Merge Sort</option>  <!-- NEW -->
</select>
```

### Step 4: Update Pseudocode

In `script.js`, update the `updateAlgorithmInfo()` method:

```javascript
updateAlgorithmInfo() {
    const pseudocodes = {
        // ... existing pseudocodes ...
        merge: `Merge Sort Algorithm:
procedure mergeSort(array, low, high)
    if low < high
        mid = (low + high) / 2
        mergeSort(array, low, mid)
        mergeSort(array, mid+1, high)
        merge(array, low, mid, high)
time complexity: O(n log n)
space complexity: O(n)`,
    };
    
    this.algoInfo.textContent = pseudocodes[this.algorithm];
}
```

### Step 5: Test

1. Refresh the page
2. Select "Merge Sort" from dropdown
3. Click "Generate Array" and "Start"
4. Observe the sorting animation

---

## Adding a New Graph Algorithm

### Step 1: Create Algorithm File

Create `graph/dijkstra.js`:

```javascript
/**
 * Dijkstra's Algorithm (Shortest Path)
 * Time Complexity: O(V²) or O((V+E) log V) with heap
 * Space Complexity: O(V)
 */

async function dijkstraTraversal(startNode) {
    const distances = new Map();
    const visited = new Set();
    
    // Initialize distances
    this.nodes.forEach(node => {
        distances.set(node, node === startNode ? 0 : Infinity);
        node.distance = node === startNode ? 0 : Infinity;
    });

    for (let count = 0; count < this.nodes.length; count++) {
        // Find unvisited node with min distance
        let minNode = null;
        let minDistance = Infinity;

        this.nodes.forEach(node => {
            if (!visited.has(node) && distances.get(node) < minDistance) {
                minNode = node;
                minDistance = distances.get(node);
            }
        });

        if (!minNode) break;

        visited.add(minNode);
        minNode.visited = true;
        this.draw();
        await sleep(getDelay(parseInt(this.speedSlider.value)));

        // Update distances to neighbors
        const neighbors = this.edges
            .filter(edge => 
                (edge.from === minNode && !visited.has(edge.to)) ||
                (edge.to === minNode && !visited.has(edge.from))
            )
            .map(edge => edge.from === minNode ? edge.to : edge.from)
            .filter((v, i, a) => a.indexOf(v) === i);

        for (const neighbor of neighbors) {
            const newDistance = distances.get(minNode) + 1;
            if (newDistance < distances.get(neighbor)) {
                distances.set(neighbor, newDistance);
                neighbor.distance = newDistance;
            }
        }
    }
}

window.dijkstraTraversal = dijkstraTraversal;
```

### Step 2: Add to HTML & Update Selector

```html
<select id="graph-algorithm-select">
    <option value="bfs">Breadth First Search (BFS)</option>
    <option value="dfs">Depth First Search (DFS)</option>
    <option value="dijkstra">Dijkstra's Algorithm</option>  <!-- NEW -->
</select>

<script src="graph/dijkstra.js"></script>
```

### Step 3: Update Graph Visualizer Class

In `script.js`, update the `startTraversal()` method in GraphVisualizer:

```javascript
async startTraversal() {
    // ... existing code ...
    
    if (algorithm === 'bfs') {
        await window.bfsTraversal.call(this, startNode);
    } else if (algorithm === 'dfs') {
        await window.dfsTraversal.call(this, startNode);
    } else if (algorithm === 'dijkstra') {
        await window.dijkstraTraversal.call(this, startNode);
    }
}
```

---

## Adding a New Tree Traversal

### Step 1: Add Method to TreeVisualizer Class

In `script.js`, add to the TreeVisualizer class:

```javascript
async levelOrder() {
    if (!this.root) return;

    this.traversalSequence = [];
    const queue = [this.root];

    while (queue.length > 0) {
        const node = queue.shift();
        await this.visitNode(node);

        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
    }
}
```

### Step 2: Update Algorithm Selector

```html
<select id="tree-algorithm-select">
    <option value="inorder">Inorder (Left-Root-Right)</option>
    <option value="preorder">Preorder (Root-Left-Right)</option>
    <option value="postorder">Postorder (Left-Right-Root)</option>
    <option value="levelorder">Level Order</option>  <!-- NEW -->
</select>
```

### Step 3: Update startTraversal Method

```javascript
const method = this.algorithmSelect.value;

if (method === 'inorder') {
    await this.inorder(this.root);
} else if (method === 'preorder') {
    await this.preorder(this.root);
} else if (method === 'postorder') {
    await this.postorder(this.root);
} else if (method === 'levelorder') {
    await this.levelOrder();
}
```

---

## Customizing Colors

### CSS Variables

Edit `style.css` to change colors:

```css
:root {
    --primary-bg: #0a0e27;           /* Deep navy background */
    --secondary-bg: #1a1f3a;         /* Dark blue background */
    --tertiary-bg: #252d47;          /* Lighter blue background */
    --accent-primary: #00d4ff;       /* Cyan accent */
    --accent-secondary: #ff006e;     /* Pink accent */
    --accent-success: #00ff41;       /* Green (sorted) */
    --accent-warning: #ffd500;       /* Yellow (compared) */
    --accent-danger: #ff4757;        /* Red (swapped) */
    --text-primary: #e0e0e0;         /* Main text */
    --text-secondary: #a0a0a0;       /* Secondary text */
}
```

### Example: Make it Purple Theme

```css
:root {
    --accent-primary: #a78bfa;       /* Purple */
    --accent-secondary: #c084fc;     /* Light purple */
    --accent-success: #34d399;       /* Mint green */
    --accent-warning: #fbbf24;       /* Amber */
    --accent-danger: #f87171;        /* Red */
}
```

---

## Customizing Animation Speed

### Add Speed Presets

In HTML, add preset buttons:

```html
<div class="speed-presets">
    <button class="speed-btn" data-speed="10">Slow</button>
    <button class="speed-btn" data-speed="50">Normal</button>
    <button class="speed-btn" data-speed="90">Fast</button>
</div>
```

### In JavaScript:

```javascript
const speedBtns = document.querySelectorAll('.speed-btn');
speedBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const speed = e.target.dataset.speed;
        document.getElementById('speed-slider').value = speed;
    });
});
```

---

## Disabling Algorithms

To hide an algorithm temporarily:

```html
<!-- Comment out or remove the script -->
<!-- <script src="sorting/bubbleSort.js"></script> -->

<!-- Remove from selector -->
<!-- <option value="bubble">Bubble Sort</option> -->
```

---

## Creating a Custom Theme

### Create a new CSS file:

```css
/* custom-theme.css */

:root {
    --primary-bg: #1a1625;          /* Dark purple */
    --secondary-bg: #2d1b4e;        /* Medium purple */
    --tertiary-bg: #413575;         /* Light purple */
    --accent-primary: #ff00ff;      /* Magenta */
    --accent-secondary: #00ffff;    /* Cyan */
    --accent-success: #ffff00;      /* Yellow */
    --accent-warning: #ff8800;      /* Orange */
    --accent-danger: #ff0000;       /* Red */
    --text-primary: #ffffff;
    --text-secondary: #cccccc;
}
```

### Link in HTML:

```html
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="custom-theme.css">  <!-- After main CSS -->
```

---

## Performance Optimization Tips

1. **Reduce Animation Speed Updates**: Combine multiple updates into batches
2. **Use requestAnimationFrame**: For smoother animations
3. **Canvas Optimization**: Use offscreen canvas for complex draws
4. **Debounce Resize**: Handle window resize efficiently
5. **Lazy Load Algorithms**: Load algorithm files only when selected

Example with requestAnimationFrame:

```javascript
let animationFrameId;

function animateWithRAF() {
    animationFrameId = requestAnimationFrame(() => {
        // Update visualization
        this.render();
        animateWithRAF();
    });
}

function stopAnimation() {
    cancelAnimationFrame(animationFrameId);
}
```

---

## Testing New Algorithms

1. **Unit Test Template**:
```javascript
// Test the algorithm with known input
async function testBubbleSort() {
    const testArray = [5, 2, 8, 1, 9];
    await bubbleSort(testArray);
    console.log('Sorted:', testArray); // Should be [1, 2, 5, 8, 9]
}
```

2. **Visual Test**: Check colors and animations match design
3. **Performance Test**: Measure with console.time()
4. **Edge Cases**: Empty array, single element, already sorted

---

## Debugging Guide

### Check Console Errors
```javascript
// Open DevTools: F12
// Errors will appear in Console tab
```

### Add Debug Logging
```javascript
console.log('Algorithm started');
console.log('Current array:', array);
console.log('Comparisons:', this.comparisons);
```

### Use Debugger
```javascript
// Add debugger statement
debugger;  // Execution pauses here

// Step through code in DevTools
```

---

## Contributing New Algorithms

Share your new algorithms:

1. Test thoroughly
2. Add comments and documentation
3. Follow existing code style
4. Include time/space complexity
5. Submit as pull request

---

## Resources

- **Algorithm Complexity**: https://en.wikipedia.org/wiki/Big_O_notation
- **Canvas API**: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
- **CSS Animations**: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Animations
- **JavaScript Async/Await**: https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Promises

---

## Common Issues & Solutions

### Issue: Algorithm doesn't run
**Solution**: Check browser console (F12) for errors. Ensure script tag is in HTML.

### Issue: Animations too jittery
**Solution**: Increase animation delay or use requestAnimationFrame

### Issue: Canvas doesn't render
**Solution**: Ensure canvas.width/height are set, not scaled with CSS

### Issue: Memory leak
**Solution**: Clear event listeners, stop intervals/timeouts

---

## Advanced: Creating a Plugin System

Example plugin loader:

```javascript
class AlgorithmPlugin {
    constructor(name, category, algorithm) {
        this.name = name;
        this.category = category;  // 'sorting', 'graph', 'tree'
        this.algorithm = algorithm;
    }
    
    register() {
        // Add to selector
        // Load script
        // Update visualizer
    }
}

// Usage
const mergeSort = new AlgorithmPlugin('Merge Sort', 'sorting', mergeSort);
mergeSort.register();
```

---

Happy Customizing! 🎉

For questions, check the main README.md or review existing algorithm implementations.
