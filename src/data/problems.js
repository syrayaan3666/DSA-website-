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
  {
    id: "count-strictly-increasing-subarrays",
    serialNumber: "02",
    title: "Count Strictly Increasing Subarrays (LeetCode 2393)",
    pattern: "Sliding Window / Streak Counter",
    difficulty: "Medium",
    statement:
      "Given an integer array nums of positive integers, return the total number of contiguous subarrays of any length (from 1 up to n) whose elements are strictly increasing from left to right. A subarray is a contiguous, non-empty sequence of elements within an array.\n\nConstraints: 1 <= nums.length <= 10^5, 1 <= nums[i] <= 10^6.",
    examples: [
      {
        input: "nums = [1, 3, 5, 4, 4, 6]",
        output: "10",
        explanation:
          "Valid strictly increasing subarrays are length 1 ([1], [3], [5], [4], [4], [6] = 6), length 2 ([1, 3], [3, 5], [4, 6] = 3), and length 3 ([1, 3, 5] = 1). Total = 6 + 3 + 1 = 10.",
      },
      {
        input: "nums = [1, 2, 3, 4, 5]",
        output: "15",
        explanation:
          "Every contiguous subarray is strictly increasing. Total = 5 * 6 / 2 = 15 (5 of length 1, 4 of length 2, 3 of length 3, 2 of length 4, and 1 of length 5).",
      },
    ],
    edgeCases: [
      "Single-element subarrays always count: every individual index forms a valid length-1 strictly increasing subarray (so a single-element array returns 1).",
      "32-bit integer overflow: when n = 10^5 and all elements strictly increase, the answer is n * (n + 1) / 2 ≈ 5 * 10^9, which overflows Java int — use long for count and streak.",
      "Equal adjacent elements (e.g., [4, 4]) are NOT strictly increasing: use strict '>' comparison and reset streak to 1.",
      "Strictly decreasing or all-equal array: streak resets to 1 at every index, returning nums.length.",
      "Exam variant (length >= 2 only): if a prompt excludes single-element subarrays, initialize count = 0 and add (streak - 1) at each step instead of streak (yielding 10 instead of 15 on [1, 2, 3, 4, 5]).",
    ],
    approach: [
      "Recognize why brute force times out: checking every (start, end) pair takes O(n^2) time, which exceeds time limits when n = 10^5.",
      "Core streak insight: maintain a single variable streak representing the length of the current strictly increasing contiguous run ending at index i. At index i, there are exactly streak valid strictly increasing subarrays ending at nums[i], one for each starting index from i - streak + 1 through i.",
      "Initialize by guarding against null or empty arrays, then set long count = 1 and long streak = 1 to account for index 0.",
      "Make a single left-to-right pass from i = 1 to n - 1. If nums[i] > nums[i - 1], increment streak; otherwise, the run breaks, so reset streak = 1.",
      "On every iteration, add streak to count. Adding 1 + 2 + ... + L across a maximal increasing run of length L automatically computes L * (L + 1) / 2 in O(n) time and O(1) space.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    javaCode: `class Solution {
    public long countSubarrays(int[] nums) {
        if (nums == null || nums.length == 0) {
            return 0;
        }

        long count = 1;  // Index 0 alone forms 1 valid subarray
        long streak = 1; // Length of current strictly increasing run

        for (int i = 1; i < nums.length; i++) {
            if (nums[i] > nums[i - 1]) {
                streak++;
            } else {
                streak = 1;
            }
            count += streak; // Add all valid subarrays ending at index i
        }

        return count;
    }
}`,
    visualizerKey: "countStrictlyIncreasingSubarrays",
  },
];
