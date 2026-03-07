/**
 * Bubble Sort Algorithm
 * Time Complexity: O(n²)
 * Space Complexity: O(1)
 * 
 * Repeatedly steps through the list, compares adjacent elements and 
 * swaps them if they're in the wrong order
 */

async function bubbleSort(array) {
    const n = array.length;

    for (let i = 0; i < n - 1; i++) {
        if (!sortingVisualizer.isRunning) break;
        let swapped = false;

        for (let j = 0; j < n - i - 1; j++) {
            if (!sortingVisualizer.isRunning) break;
            await sortingVisualizer.waitIfPaused();

            // Highlight current comparison
            sortingVisualizer.highlightBars([j, j + 1], 'compared');
            sortingVisualizer.comparisons++;
            sortingVisualizer.updateStats();

            await sleep(getDelay(parseInt(sortingVisualizer.speedSlider.value)));

            if (array[j] > array[j + 1]) {
                // Swap elements
                [array[j], array[j + 1]] = [array[j + 1], array[j]];
                sortingVisualizer.array = array;
                sortingVisualizer.swaps++;
                swapped = true;
                sortingVisualizer.updateStats();
            }

            sortingVisualizer.render();
        }

        // Mark the last element as sorted
        sortingVisualizer.updateBar(n - i - 1, 'sorted');

        if (!swapped) break; // Array is already sorted
    }

    // Mark all as sorted
    sortingVisualizer.markAllSorted();
    sortingVisualizer.render();
}
