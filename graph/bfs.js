/**
 * Breadth First Search (BFS) Algorithm
 * Time Complexity: O(V + E) where V = vertices, E = edges
 * Space Complexity: O(V) for queue
 * 
 * Explores graph level by level, visiting all neighbors before moving deeper.
 * Uses a queue data structure.
 */

async function bfsTraversal(startNode) {
    if (!startNode) return;
    
    const queue = [startNode];
    const visited = new Set();
    visited.add(startNode);
    startNode.visited = true;
    this.recordVisit(startNode);

    while (queue.length > 0) {
        const node = queue.shift();

        // Animate visiting the node
        this.draw();
        await sleep(getDelay(parseInt(this.speedSlider.value)));

        // Find neighbors (connected nodes)
        const neighbors = [];
        this.edges.forEach(edge => {
            if (edge.from === node && !visited.has(edge.to)) {
                neighbors.push(edge.to);
            } else if (edge.to === node && !visited.has(edge.from)) {
                neighbors.push(edge.from);
            }
        });

        // Remove duplicates
        const uniqueNeighbors = [...new Set(neighbors)];

        for (const neighbor of uniqueNeighbors) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                neighbor.visited = true;
                queue.push(neighbor);
                this.recordVisit(neighbor);
                this.draw();
                await sleep(getDelay(parseInt(this.speedSlider.value)) * 0.5);
            }
        }
    }
}

// Make it accessible to the window object
window.bfsTraversal = bfsTraversal;
