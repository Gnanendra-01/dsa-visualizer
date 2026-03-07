/**
 * Insertion Sort Algorithm
 * Time Complexity: O(n²)
 * Space Complexity: O(1)
 * 
 * Builds the final sorted array one item at a time.
 * Iterates through array, for each element inserts it into correct position.
 */

async function insertionSort(array) {
    for (let i = 1; i < array.length; i++) {
        if (!sortingVisualizer.isRunning) break;
        const key = array[i];
        let j = i - 1;

        while (j >= 0) {
            if (!sortingVisualizer.isRunning) break;
            await sortingVisualizer.waitIfPaused();

            // Highlight current comparison
            sortingVisualizer.highlightBars([j, i], 'compared');
            sortingVisualizer.comparisons++;
            sortingVisualizer.updateStats();

            await sleep(getDelay(parseInt(sortingVisualizer.speedSlider.value)));

            if (array[j] > key) {
                array[j + 1] = array[j];
                sortingVisualizer.array = array;
                sortingVisualizer.swaps++;
                sortingVisualizer.updateStats();
                j--;
            } else {
                break;
            }

            sortingVisualizer.render();
        }

        array[j + 1] = key;
        sortingVisualizer.array = array;

        // Mark sorted portion
        for (let k = 0; k <= i; k++) {
            sortingVisualizer.updateBar(k, 'sorted');
        }

        sortingVisualizer.render();
    }

    // Mark all as sorted
    sortingVisualizer.markAllSorted();
    sortingVisualizer.render();
}
