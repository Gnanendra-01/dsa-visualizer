/**
 * Depth First Search (DFS) Algorithm
 * Time Complexity: O(V + E) where V = vertices, E = edges
 * Space Complexity: O(V) for recursion stack
 * 
 * Explores graph by going as deep as possible before backtracking.
 * Uses recursion (or explicit stack).
 */

async function dfsTraversal(startNode) {
    if (!startNode) return;
    
    const visited = new Set();

    async function dfs(node) {
        if (!node || visited.has(node)) return;
        
        visited.add(node);
        node.visited = true;
        this.recordVisit(node);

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
                await dfs.call(this, neighbor);
            }
        }
    }

    await dfs.call(this, startNode);
}

// Make it accessible to the window object
window.dfsTraversal = dfsTraversal;
