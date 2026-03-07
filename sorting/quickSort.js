/**
 * Quick Sort Algorithm
 * Time Complexity: O(n log n) average, O(n²) worst case
 * Space Complexity: O(log n) for recursion stack
 * 
 * Divide and conquer algorithm. Picks a pivot element and partitions
 * array around it, then recursively sorts the partitions.
 */

async function quickSort(array, low = 0, high = array.length - 1) {
    if (!sortingVisualizer.isRunning) return;
    if (low < high) {
        const pi = await partition(array, low, high);

        // Recursively sort left partition
        await quickSort(array, low, pi - 1);

        // Recursively sort right partition
        await quickSort(array, pi + 1, high);
    } else if (low === high) {
        // Mark single element as sorted
        sortingVisualizer.updateBar(low, 'sorted');
    }

    // If we're at the top level, mark all as sorted
    if (low === 0 && high === array.length - 1) {
        sortingVisualizer.markAllSorted();
        sortingVisualizer.render();
    }
}

async function partition(array, low, high) {
    const pivot = array[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
        if (!sortingVisualizer.isRunning) break;
        await sortingVisualizer.waitIfPaused();

        // Highlight current comparison
        sortingVisualizer.highlightBars([j, high], 'compared');
        sortingVisualizer.comparisons++;
        sortingVisualizer.updateStats();

        await sleep(getDelay(parseInt(sortingVisualizer.speedSlider.value)));

        if (array[j] < pivot) {
            i++;
            // Swap
            [array[i], array[j]] = [array[j], array[i]];
            sortingVisualizer.array = array;
            sortingVisualizer.swaps++;
            sortingVisualizer.updateStats();
        }

        sortingVisualizer.render();
    }

    // Place pivot in correct position
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    sortingVisualizer.array = array;
    sortingVisualizer.swaps++;
    sortingVisualizer.updateStats();
    sortingVisualizer.render();

    return i + 1;
}
