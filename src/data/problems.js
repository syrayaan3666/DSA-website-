export const problems = [
  {
    id: "count-increasing-windows",
    serialNumber: "01",
    title: "Count Strictly Increasing Contiguous Windows",
    pattern: "Sliding Window",
    difficulty: "Easy",
    statement:
      "Given an integer array yCoordinates and a fixed window size k, count how many contiguous windows of exact length k are strictly increasing from left to right. Overlapping windows must be counted separately.",
    examples: [
      {
        input: "yCoordinates = [6, 5, 7, 8, 3, 5, 6], k = 3",
        output: "2",
        explanation: "The increasing windows are [5, 7, 8] and [3, 5, 6].",
      },
      {
        input: "yCoordinates = [1, 2, 3, 4], k = 3",
        output: "2",
        explanation: "The overlapping windows [1, 2, 3] and [2, 3, 4] both count.",
      },
    ],
    edgeCases: [
      "Equal adjacent values (e.g., 4, 4) break the strictly increasing run and reset streak to 1 (use >, not >=).",
      "Overlapping runs count every valid window because streak >= k stays true as the run continues.",
      "When k = 1, every single element counts as a valid window.",
      "Return 0 if k <= 0, the array is null, or k > yCoordinates.length.",
    ],
    approach: [
      "Return 0 when the array is null, k is not positive, or k is larger than the array.",
      "Scan once, tracking the length of the strictly increasing run ending at the current index.",
      "Extend the run when the current value is greater than its previous value; otherwise reset the run to 1.",
      "Each time the run length reaches at least k, count one window ending at this index.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    javaCode: `public class Solution {
    public static int countIncreasingWindows(int[] yCoordinates, int k) {
        if (yCoordinates == null || k <= 0 || k > yCoordinates.length) {
            return 0;
        }

        int count = 0;
        int streak = 0;

        for (int i = 0; i < yCoordinates.length; i++) {
            if (i > 0 && yCoordinates[i] > yCoordinates[i - 1]) {
                streak++;
            } else {
                streak = 1; // Start a new strictly increasing run
            }

            if (streak >= k) {
                count++; // The k-length window ending at i is valid
            }
        }

        return count;
    }
}`,
    visualizerKey: "increasing-windows",
  },
];
