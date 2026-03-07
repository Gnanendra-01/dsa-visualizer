/**
 * Selection Sort Algorithm
 * Time Complexity: O(n²)
 * Space Complexity: O(1)
 * 
 * Divides array into sorted and unsorted portions.
 * Repeatedly finds the minimum element and moves it to sorted portion.
 */

async function selectionSort(array) {
    const n = array.length;

    for (let i = 0; i < n - 1; i++) {
        if (!sortingVisualizer.isRunning) break;
        let minIndex = i;

        for (let j = i + 1; j < n; j++) {
            if (!sortingVisualizer.isRunning) break;
            await sortingVisualizer.waitIfPaused();

            // Highlight current comparison
            sortingVisualizer.highlightBars([minIndex, j], 'compared');
            sortingVisualizer.comparisons++;
            sortingVisualizer.updateStats();

            await sleep(getDelay(parseInt(sortingVisualizer.speedSlider.value)));

            if (array[j] < array[minIndex]) {
                minIndex = j;
            }

            sortingVisualizer.render();
        }

        // Swap if minimum is not at current position
        if (minIndex !== i) {
            [array[i], array[minIndex]] = [array[minIndex], array[i]];
            sortingVisualizer.array = array;
            sortingVisualizer.swaps++;
            sortingVisualizer.updateStats();
        }

        // Mark the element in correct position as sorted
        sortingVisualizer.updateBar(i, 'sorted');
        sortingVisualizer.render();
    }

    // Mark all as sorted
    sortingVisualizer.markAllSorted();
    sortingVisualizer.render();
}
