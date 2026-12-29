import { mulberry32, hashString, seededShuffle } from './seeded-random';

export type PrepStatus = 'todo' | 'done' | 'revise';
export type PrepDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface LastMinPrepQuestion {
  leetcodeId: number;
  title: string;
  difficulty: PrepDifficulty;
  category: string;
  pattern: string;
  /** Optional custom URL (e.g. GeeksforGeeks). Defaults to LeetCode. */
  url?: string;
  /** Flags a must-do question so it can be highlighted / surfaced first. */
  important?: boolean;
}

export interface LastMinPrepProgress {
  leetcode_id: number;
  user_id: string;
  status: PrepStatus;
  notes: string;
  updated_at: string;
}

export interface LastMinPrepCategory {
  id: string;
  name: string;
  pattern: string;
  questions: LastMinPrepQuestion[];
}

/**
 * Ordered rules: first regex that matches the pattern text wins.
 * Trees are their own bucket, checked before Graphs, so any pattern mentioning
 * "tree"/"BST"/LCA lands under Trees even if it also says BFS/DFS — the plain
 * (non-tree) traversal patterns fall through to Graphs.
 * Every rule here maps to a conceptual topic, not the literal algorithm-technique
 * wording, so near-synonyms (e.g. "Topo" vs "Topological", "hash" vs "frequency
 * map") land in the same bucket instead of spilling into "Other".
 */
const BROAD_TOPIC_RULES: [RegExp, string][] = [
  [/\bdp\b|dynamic programming|knapsack|\blis\b|\blcs\b/i, 'DP'],
  [/\btree\b|\bbst\b|binary search tree|lowest common ancestor|\blca\b/i, 'Trees'],
  [
    /graph|dijkstra|bellman|\btopo\b|topolog|\bdsu\b|union find|\bmst\b|bipartit|eulerian|hamiltonian|\bbfs\b|\bdfs\b|traversal|shortest path|cycle detection/i,
    'Graphs',
  ],
  [/design/i, 'Design'],
  [/backtracking|meet in the middle/i, 'Backtracking'],
  [/binary search/i, 'Binary Search'],
  [/sliding window|\bwindow\b/i, 'Sliding Window'],
  [/two pointers?/i, 'Two Pointers'],
  [/interval/i, 'Intervals'],
  [/\btrie\b/i, 'Trie'],
  [/heap/i, 'Heap'],
  [/\bstack\b/i, 'Stack'],
  [/queue|deque/i, 'Queue / Deque'],
  [/linked list/i, 'Linked List'],
  // "BIT" is often the Binary Indexed Tree abbreviation, not bit manipulation — Sorting/Graphs claim those patterns first.
  [/\bsort\b|sorting|dutch flag|partition/i, 'Sorting'],
  [/\bbit\b|\bbits\b|xor/i, 'Bit Manipulation'],
  [/greedy/i, 'Greedy'],
  [/grid|matrix/i, 'Grid / Matrix'],
  [/hash|frequency/i, 'Hashing'],
  [/prefix sum|difference array/i, 'Prefix Sum'],
  [/string|kmp|manacher|z algorithm|suffix|palindrome|expand around center/i, 'String'],
  [/\bkadane\b|array scan|array simulation|two-pass scan/i, 'Arrays'],
  [/math|number theory|combinatoric|geometry|probability|modular|reservoir sampling|fisher-yates|shuffle|brute force|counting/i, 'Math'],
];

/** Collapses a fine-grained pattern (e.g. "Tree-to-graph BFS") into a broad topic bucket (e.g. "Graphs"). */
export function getBroadTopic(pattern: string): string {
  if (!pattern) return 'Other';
  for (const [regex, topic] of BROAD_TOPIC_RULES) {
    if (regex.test(pattern)) return topic;
  }
  return 'Other';
}

function q(
  leetcodeId: number,
  title: string,
  difficulty: PrepDifficulty,
  category: string,
  pattern: string,
  url?: string
): LastMinPrepQuestion {
  return { leetcodeId, title, difficulty, category, pattern, url };
}

export const LAST_MIN_PREP_CATEGORIES: LastMinPrepCategory[] = [
  {
    id: 'sliding-window',
    name: '1. Sliding Window',
    pattern: 'Variable / fixed window',
    questions: [
      q(3, 'Longest Substring Without Repeating Characters', 'Medium', '1. Sliding Window', 'Variable window'),
      q(76, 'Minimum Window Substring', 'Hard', '1. Sliding Window', 'Variable window + frequency map'),
      q(209, 'Minimum Size Subarray Sum', 'Medium', '1. Sliding Window', 'Variable window'),
      q(424, 'Longest Repeating Character Replacement', 'Medium', '1. Sliding Window', 'Variable window'),
      q(567, 'Permutation in String', 'Medium', '1. Sliding Window', 'Fixed window + frequency'),
      q(904, 'Fruit Into Baskets', 'Medium', '1. Sliding Window', 'Variable window'),
    ],
  },
  {
    id: 'two-pointers',
    name: '2. Two Pointers',
    pattern: 'Two pointers',
    questions: [
      q(11, 'Container With Most Water', 'Medium', '2. Two Pointers', 'Two pointers'),
      q(15, '3Sum', 'Medium', '2. Two Pointers', 'Two pointers + sort'),
      q(16, '3Sum Closest', 'Medium', '2. Two Pointers', 'Two pointers + sort'),
      q(18, '4Sum', 'Medium', '2. Two Pointers', 'Two pointers + sort'),
      q(42, 'Trapping Rain Water', 'Hard', '2. Two Pointers', 'Two pointers'),
      q(167, 'Two Sum II - Input Array Is Sorted', 'Medium', '2. Two Pointers', 'Two pointers'),
    ],
  },
  {
    id: 'fast-slow',
    name: '3. Fast/Slow Pointers (Linked List)',
    pattern: 'Floyd cycle / two pointers',
    questions: [
      q(141, 'Linked List Cycle', 'Easy', '3. Fast/Slow Pointers (Linked List)', 'Fast/slow pointers'),
      q(142, 'Linked List Cycle II', 'Medium', '3. Fast/Slow Pointers (Linked List)', 'Fast/slow pointers'),
      q(19, 'Remove Nth Node From End of List', 'Medium', '3. Fast/Slow Pointers (Linked List)', 'Two pointers'),
      q(876, 'Middle of the Linked List', 'Easy', '3. Fast/Slow Pointers (Linked List)', 'Fast/slow pointers'),
      q(160, 'Intersection of Two Linked Lists', 'Easy', '3. Fast/Slow Pointers (Linked List)', 'Two pointers'),
      q(234, 'Palindrome Linked List', 'Easy', '3. Fast/Slow Pointers (Linked List)', 'Fast/slow + reverse'),
    ],
  },
  {
    id: 'binary-search-sorted',
    name: '4. Binary Search on Sorted Data',
    pattern: 'Binary search',
    questions: [
      q(33, 'Search in Rotated Sorted Array', 'Medium', '4. Binary Search on Sorted Data', 'Binary search'),
      q(34, 'Find First and Last Position of Element in Sorted Array', 'Medium', '4. Binary Search on Sorted Data', 'Binary search'),
      q(35, 'Search Insert Position', 'Easy', '4. Binary Search on Sorted Data', 'Binary search'),
      q(153, 'Find Minimum in Rotated Sorted Array', 'Medium', '4. Binary Search on Sorted Data', 'Binary search'),
      q(162, 'Find Peak Element', 'Medium', '4. Binary Search on Sorted Data', 'Binary search'),
      q(704, 'Binary Search', 'Easy', '4. Binary Search on Sorted Data', 'Binary search'),
    ],
  },
  {
    id: 'binary-search-answer',
    name: '5. Binary Search on Answer',
    pattern: 'Binary search on answer',
    questions: [
      q(875, 'Koko Eating Bananas', 'Medium', '5. Binary Search on Answer', 'Binary search on answer'),
      q(1011, 'Capacity To Ship Packages Within D Days', 'Medium', '5. Binary Search on Answer', 'Binary search on answer'),
      q(410, 'Split Array Largest Sum', 'Hard', '5. Binary Search on Answer', 'Binary search on answer'),
      q(774, 'Minimize Max Distance to Gas Station', 'Hard', '5. Binary Search on Answer', 'Binary search on answer'),
      q(1283, 'Find the Smallest Divisor Given a Threshold', 'Medium', '5. Binary Search on Answer', 'Binary search on answer'),
      q(1482, 'Minimum Number of Days to Make m Bouquets', 'Medium', '5. Binary Search on Answer', 'Binary search on answer'),
    ],
  },
  {
    id: 'hashing',
    name: '6. Hashing / Frequency Maps',
    pattern: 'Hash map',
    questions: [
      q(1, 'Two Sum', 'Easy', '6. Hashing / Frequency Maps', 'Hash map'),
      q(49, 'Group Anagrams', 'Medium', '6. Hashing / Frequency Maps', 'Hash map'),
      q(128, 'Longest Consecutive Sequence', 'Medium', '6. Hashing / Frequency Maps', 'Hash set'),
      q(217, 'Contains Duplicate', 'Easy', '6. Hashing / Frequency Maps', 'Hash set'),
      q(242, 'Valid Anagram', 'Easy', '6. Hashing / Frequency Maps', 'Frequency map'),
      q(347, 'Top K Frequent Elements', 'Medium', '6. Hashing / Frequency Maps', 'Hash map + heap'),
    ],
  },
  {
    id: 'prefix-sum',
    name: '7. Prefix Sum / Running Sum',
    pattern: 'Prefix sum',
    questions: [
      q(303, 'Range Sum Query - Immutable', 'Easy', '7. Prefix Sum / Running Sum', 'Prefix sum'),
      q(560, 'Subarray Sum Equals K', 'Medium', '7. Prefix Sum / Running Sum', 'Prefix sum + hash'),
      q(724, 'Find Pivot Index', 'Easy', '7. Prefix Sum / Running Sum', 'Prefix sum'),
      q(930, 'Binary Subarrays With Sum', 'Medium', '7. Prefix Sum / Running Sum', 'Prefix sum'),
      q(974, 'Subarray Sums Divisible by K', 'Medium', '7. Prefix Sum / Running Sum', 'Prefix sum + mod'),
      q(523, 'Continuous Subarray Sum', 'Medium', '7. Prefix Sum / Running Sum', 'Prefix sum + mod'),
    ],
  },
  {
    id: 'difference-array',
    name: '8. Difference Array / Range Updates',
    pattern: 'Difference array',
    questions: [
      q(370, 'Range Addition', 'Medium', '8. Difference Array / Range Updates', 'Difference array'),
      q(1094, 'Car Pooling', 'Medium', '8. Difference Array / Range Updates', 'Difference array'),
      q(1109, 'Corporate Flight Bookings', 'Medium', '8. Difference Array / Range Updates', 'Difference array'),
      q(1893, 'Check if All the Integers in a Range Are Covered', 'Easy', '8. Difference Array / Range Updates', 'Difference array'),
      q(1943, 'Describe the Painting', 'Medium', '8. Difference Array / Range Updates', 'Difference array / sweep'),
      q(2381, 'Shifting Letters II', 'Medium', '8. Difference Array / Range Updates', 'Difference array'),
    ],
  },
  {
    id: 'monotonic-stack',
    name: '9. Monotonic Stack',
    pattern: 'Monotonic stack',
    questions: [
      q(739, 'Daily Temperatures', 'Medium', '9. Monotonic Stack', 'Monotonic stack'),
      q(496, 'Next Greater Element I', 'Easy', '9. Monotonic Stack', 'Monotonic stack'),
      q(503, 'Next Greater Element II', 'Medium', '9. Monotonic Stack', 'Monotonic stack'),
      q(84, 'Largest Rectangle in Histogram', 'Hard', '9. Monotonic Stack', 'Monotonic stack'),
      q(85, 'Maximal Rectangle', 'Hard', '9. Monotonic Stack', 'Monotonic stack'),
      q(901, 'Online Stock Span', 'Medium', '9. Monotonic Stack', 'Monotonic stack'),
    ],
  },
  {
    id: 'monotonic-queue',
    name: '10. Monotonic Queue / Deque',
    pattern: 'Monotonic deque',
    questions: [
      q(239, 'Sliding Window Maximum', 'Hard', '10. Monotonic Queue / Deque', 'Monotonic deque'),
      q(862, 'Shortest Subarray with Sum at Least K', 'Hard', '10. Monotonic Queue / Deque', 'Prefix + monotonic deque'),
      q(1425, 'Constrained Subsequence Sum', 'Hard', '10. Monotonic Queue / Deque', 'DP + monotonic deque'),
      q(1438, 'Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit', 'Medium', '10. Monotonic Queue / Deque', 'Monotonic deque'),
      q(1499, 'Max Value of Equation', 'Hard', '10. Monotonic Queue / Deque', 'Monotonic deque'),
      q(1696, 'Jump Game VI', 'Medium', '10. Monotonic Queue / Deque', 'DP + monotonic deque'),
    ],
  },
  {
    id: 'heap-top-k',
    name: '11. Heap / Top K',
    pattern: 'Heap',
    questions: [
      q(215, 'Kth Largest Element in an Array', 'Medium', '11. Heap / Top K', 'Heap / quickselect'),
      q(347, 'Top K Frequent Elements', 'Medium', '11. Heap / Top K', 'Heap'),
      q(692, 'Top K Frequent Words', 'Medium', '11. Heap / Top K', 'Heap'),
      q(703, 'Kth Largest Element in a Stream', 'Easy', '11. Heap / Top K', 'Heap'),
      q(973, 'K Closest Points to Origin', 'Medium', '11. Heap / Top K', 'Heap'),
      q(1046, 'Last Stone Weight', 'Easy', '11. Heap / Top K', 'Heap'),
    ],
  },
  {
    id: 'intervals',
    name: '12. Intervals',
    pattern: 'Intervals',
    questions: [
      q(56, 'Merge Intervals', 'Medium', '12. Intervals', 'Sort + merge'),
      q(57, 'Insert Interval', 'Medium', '12. Intervals', 'Intervals'),
      q(252, 'Meeting Rooms', 'Easy', '12. Intervals', 'Sort'),
      q(253, 'Meeting Rooms II', 'Medium', '12. Intervals', 'Sweep / heap'),
      q(435, 'Non-overlapping Intervals', 'Medium', '12. Intervals', 'Greedy'),
      q(452, 'Minimum Number of Arrows to Burst Balloons', 'Medium', '12. Intervals', 'Greedy'),
    ],
  },
  {
    id: 'greedy',
    name: '13. Greedy Scheduling / Sorting',
    pattern: 'Greedy',
    questions: [
      q(45, 'Jump Game II', 'Medium', '13. Greedy Scheduling / Sorting', 'Greedy'),
      q(55, 'Jump Game', 'Medium', '13. Greedy Scheduling / Sorting', 'Greedy'),
      q(406, 'Queue Reconstruction by Height', 'Medium', '13. Greedy Scheduling / Sorting', 'Greedy + sort'),
      q(621, 'Task Scheduler', 'Medium', '13. Greedy Scheduling / Sorting', 'Greedy'),
      q(763, 'Partition Labels', 'Medium', '13. Greedy Scheduling / Sorting', 'Greedy'),
      q(134, 'Gas Station', 'Medium', '13. Greedy Scheduling / Sorting', 'Greedy'),
    ],
  },
  {
    id: 'linked-list',
    name: '14. Linked List Manipulation',
    pattern: 'Linked list',
    questions: [
      q(21, 'Merge Two Sorted Lists', 'Easy', '14. Linked List Manipulation', 'Linked list'),
      q(23, 'Merge k Sorted Lists', 'Hard', '14. Linked List Manipulation', 'Heap / merge'),
      q(24, 'Swap Nodes in Pairs', 'Medium', '14. Linked List Manipulation', 'Linked list'),
      q(25, 'Reverse Nodes in k-Group', 'Hard', '14. Linked List Manipulation', 'Linked list'),
      q(92, 'Reverse Linked List II', 'Medium', '14. Linked List Manipulation', 'Linked list'),
      q(138, 'Copy List with Random Pointer', 'Medium', '14. Linked List Manipulation', 'Hash / weave'),
    ],
  },
  {
    id: 'tree-dfs',
    name: '15. Tree DFS',
    pattern: 'Tree DFS',
    questions: [
      q(104, 'Maximum Depth of Binary Tree', 'Easy', '15. Tree DFS', 'DFS'),
      q(112, 'Path Sum', 'Easy', '15. Tree DFS', 'DFS'),
      q(113, 'Path Sum II', 'Medium', '15. Tree DFS', 'DFS'),
      q(543, 'Diameter of Binary Tree', 'Easy', '15. Tree DFS', 'DFS'),
      q(124, 'Binary Tree Maximum Path Sum', 'Hard', '15. Tree DFS', 'DFS'),
      q(226, 'Invert Binary Tree', 'Easy', '15. Tree DFS', 'DFS'),
    ],
  },
  {
    id: 'tree-bfs',
    name: '16. Tree BFS / Level Order',
    pattern: 'Tree BFS',
    questions: [
      q(102, 'Binary Tree Level Order Traversal', 'Medium', '16. Tree BFS / Level Order', 'BFS'),
      q(103, 'Binary Tree Zigzag Level Order Traversal', 'Medium', '16. Tree BFS / Level Order', 'BFS'),
      q(199, 'Binary Tree Right Side View', 'Medium', '16. Tree BFS / Level Order', 'BFS'),
      q(515, 'Find Largest Value in Each Tree Row', 'Medium', '16. Tree BFS / Level Order', 'BFS'),
      q(637, 'Average of Levels in Binary Tree', 'Easy', '16. Tree BFS / Level Order', 'BFS'),
      q(116, 'Populating Next Right Pointers in Each Node', 'Medium', '16. Tree BFS / Level Order', 'BFS / links'),
    ],
  },
  {
    id: 'bst',
    name: '17. BST Problems',
    pattern: 'BST',
    questions: [
      q(98, 'Validate Binary Search Tree', 'Medium', '17. BST Problems', 'BST inorder'),
      q(99, 'Recover Binary Search Tree', 'Medium', '17. BST Problems', 'BST'),
      q(230, 'Kth Smallest Element in a BST', 'Medium', '17. BST Problems', 'BST inorder'),
      q(235, 'Lowest Common Ancestor of a Binary Search Tree', 'Medium', '17. BST Problems', 'BST'),
      q(450, 'Delete Node in a BST', 'Medium', '17. BST Problems', 'BST'),
      q(700, 'Search in a Binary Search Tree', 'Easy', '17. BST Problems', 'BST'),
    ],
  },
  {
    id: 'backtracking-basics',
    name: '18. Backtracking Basics',
    pattern: 'Backtracking',
    questions: [
      q(46, 'Permutations', 'Medium', '18. Backtracking Basics', 'Backtracking'),
      q(47, 'Permutations II', 'Medium', '18. Backtracking Basics', 'Backtracking'),
      q(77, 'Combinations', 'Medium', '18. Backtracking Basics', 'Backtracking'),
      q(78, 'Subsets', 'Medium', '18. Backtracking Basics', 'Backtracking'),
      q(90, 'Subsets II', 'Medium', '18. Backtracking Basics', 'Backtracking'),
      q(39, 'Combination Sum', 'Medium', '18. Backtracking Basics', 'Backtracking'),
    ],
  },
  {
    id: 'backtracking-constraints',
    name: '19. Backtracking with Constraints',
    pattern: 'Backtracking',
    questions: [
      q(40, 'Combination Sum II', 'Medium', '19. Backtracking with Constraints', 'Backtracking'),
      q(17, 'Letter Combinations of a Phone Number', 'Medium', '19. Backtracking with Constraints', 'Backtracking'),
      q(79, 'Word Search', 'Medium', '19. Backtracking with Constraints', 'Backtracking / DFS'),
      q(131, 'Palindrome Partitioning', 'Medium', '19. Backtracking with Constraints', 'Backtracking'),
      q(51, 'N-Queens', 'Hard', '19. Backtracking with Constraints', 'Backtracking'),
      q(52, 'N-Queens II', 'Hard', '19. Backtracking with Constraints', 'Backtracking'),
    ],
  },
  {
    id: 'graph-bfs-dfs',
    name: '20. Graph BFS / DFS',
    pattern: 'Graph traversal',
    questions: [
      q(200, 'Number of Islands', 'Medium', '20. Graph BFS / DFS', 'DFS / BFS'),
      q(695, 'Max Area of Island', 'Medium', '20. Graph BFS / DFS', 'DFS / BFS'),
      q(733, 'Flood Fill', 'Easy', '20. Graph BFS / DFS', 'DFS / BFS'),
      q(994, 'Rotting Oranges', 'Medium', '20. Graph BFS / DFS', 'Multi-source BFS'),
      q(1091, 'Shortest Path in Binary Matrix', 'Medium', '20. Graph BFS / DFS', 'BFS'),
      q(1254, 'Number of Closed Islands', 'Medium', '20. Graph BFS / DFS', 'DFS / BFS'),
    ],
  },
  {
    id: 'topo-sort',
    name: '21. Topological Sort / DAG',
    pattern: 'Topological sort',
    questions: [
      q(207, 'Course Schedule', 'Medium', '21. Topological Sort / DAG', 'Topo sort'),
      q(210, 'Course Schedule II', 'Medium', '21. Topological Sort / DAG', 'Topo sort'),
      q(802, 'Find Eventual Safe States', 'Medium', '21. Topological Sort / DAG', 'Topo / cycle'),
      q(1462, 'Course Schedule IV', 'Medium', '21. Topological Sort / DAG', 'Topo / reachability'),
      q(1203, 'Sort Items by Groups Respecting Dependencies', 'Hard', '21. Topological Sort / DAG', 'Two-level topo'),
      q(2115, 'Find All Possible Recipes from Given Supplies', 'Medium', '21. Topological Sort / DAG', 'Topo sort'),
    ],
  },
  {
    id: 'union-find',
    name: '22. Union Find / DSU',
    pattern: 'Union Find',
    questions: [
      q(547, 'Number of Provinces', 'Medium', '22. Union Find / DSU', 'DSU'),
      q(684, 'Redundant Connection', 'Medium', '22. Union Find / DSU', 'DSU'),
      q(1319, 'Number of Operations to Make Network Connected', 'Medium', '22. Union Find / DSU', 'DSU'),
      q(1579, 'Remove Max Number of Edges to Keep Graph Fully Traversable', 'Hard', '22. Union Find / DSU', 'Multiple DSU'),
      q(990, 'Satisfiability of Equality Equations', 'Medium', '22. Union Find / DSU', 'DSU'),
      q(1202, 'Smallest String With Swaps', 'Medium', '22. Union Find / DSU', 'DSU'),
    ],
  },
  {
    id: 'shortest-path',
    name: '23. Shortest Path',
    pattern: 'Dijkstra / BFS',
    questions: [
      q(743, 'Network Delay Time', 'Medium', '23. Shortest Path', 'Dijkstra'),
      q(787, 'Cheapest Flights Within K Stops', 'Medium', '23. Shortest Path', 'Bellman / Dijkstra'),
      q(1514, 'Path with Maximum Probability', 'Medium', '23. Shortest Path', 'Dijkstra'),
      q(1631, 'Path With Minimum Effort', 'Medium', '23. Shortest Path', 'Dijkstra / binary search'),
      q(1334, 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', 'Medium', '23. Shortest Path', 'Floyd / Dijkstra'),
      q(1976, 'Number of Ways to Arrive at Destination', 'Medium', '23. Shortest Path', 'Dijkstra + DP'),
    ],
  },
  {
    id: 'mst',
    name: '24. MST / Graph Greedy',
    pattern: 'MST',
    questions: [
      q(1584, 'Min Cost to Connect All Points', 'Medium', '24. MST / Graph Greedy', 'MST'),
      q(1135, 'Connecting Cities With Minimum Cost', 'Medium', '24. MST / Graph Greedy', 'MST'),
      q(1168, 'Optimize Water Distribution in a Village', 'Hard', '24. MST / Graph Greedy', 'MST'),
      q(1489, 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree', 'Hard', '24. MST / Graph Greedy', 'MST + DSU'),
      q(778, 'Swim in Rising Water', 'Hard', '24. MST / Graph Greedy', 'Dijkstra / binary search'),
      q(1102, 'Path With Maximum Minimum Value', 'Medium', '24. MST / Graph Greedy', 'Binary search / Union'),
    ],
  },
  {
    id: 'trie',
    name: '25. Trie',
    pattern: 'Trie',
    questions: [
      q(208, 'Implement Trie (Prefix Tree)', 'Medium', '25. Trie', 'Trie'),
      q(211, 'Design Add and Search Words Data Structure', 'Medium', '25. Trie', 'Trie'),
      q(212, 'Word Search II', 'Hard', '25. Trie', 'Trie + DFS'),
      q(648, 'Replace Words', 'Medium', '25. Trie', 'Trie'),
      q(677, 'Map Sum Pairs', 'Medium', '25. Trie', 'Trie'),
      q(1268, 'Search Suggestions System', 'Medium', '25. Trie', 'Trie / sort'),
    ],
  },
  {
    id: 'bit-manipulation',
    name: '26. Bit Manipulation',
    pattern: 'Bits',
    questions: [
      q(136, 'Single Number', 'Easy', '26. Bit Manipulation', 'XOR'),
      q(137, 'Single Number II', 'Medium', '26. Bit Manipulation', 'Bits'),
      q(191, 'Number of 1 Bits', 'Easy', '26. Bit Manipulation', 'Bits'),
      q(338, 'Counting Bits', 'Easy', '26. Bit Manipulation', 'DP + bits'),
      q(268, 'Missing Number', 'Easy', '26. Bit Manipulation', 'XOR / math'),
      q(190, 'Reverse Bits', 'Easy', '26. Bit Manipulation', 'Bits'),
    ],
  },
  {
    id: '1d-dp',
    name: '27. 1D DP Basics',
    pattern: '1D DP',
    questions: [
      q(70, 'Climbing Stairs', 'Easy', '27. 1D DP Basics', '1D DP'),
      q(198, 'House Robber', 'Medium', '27. 1D DP Basics', '1D DP'),
      q(213, 'House Robber II', 'Medium', '27. 1D DP Basics', '1D DP'),
      q(322, 'Coin Change', 'Medium', '27. 1D DP Basics', 'Unbounded knapsack'),
      q(279, 'Perfect Squares', 'Medium', '27. 1D DP Basics', '1D DP'),
      q(300, 'Longest Increasing Subsequence', 'Medium', '27. 1D DP Basics', 'LIS'),
    ],
  },
  {
    id: 'knapsack-dp',
    name: '28. Knapsack / Subset DP',
    pattern: 'Knapsack DP',
    questions: [
      q(416, 'Partition Equal Subset Sum', 'Medium', '28. Knapsack / Subset DP', '0/1 knapsack'),
      q(494, 'Target Sum', 'Medium', '28. Knapsack / Subset DP', 'Subset DP'),
      q(518, 'Coin Change II', 'Medium', '28. Knapsack / Subset DP', 'Unbounded knapsack'),
      q(474, 'Ones and Zeroes', 'Medium', '28. Knapsack / Subset DP', '2D knapsack'),
      q(1049, 'Last Stone Weight II', 'Medium', '28. Knapsack / Subset DP', 'Subset DP'),
      q(879, 'Profitable Schemes', 'Hard', '28. Knapsack / Subset DP', 'Knapsack counting'),
    ],
  },
  {
    id: 'grid-dp',
    name: '29. Grid DP',
    pattern: 'Grid DP',
    questions: [
      q(62, 'Unique Paths', 'Medium', '29. Grid DP', 'Grid DP'),
      q(63, 'Unique Paths II', 'Medium', '29. Grid DP', 'Grid DP'),
      q(64, 'Minimum Path Sum', 'Medium', '29. Grid DP', 'Grid DP'),
      q(221, 'Maximal Square', 'Medium', '29. Grid DP', 'Grid DP'),
      q(931, 'Minimum Falling Path Sum', 'Medium', '29. Grid DP', 'Grid DP'),
      q(120, 'Triangle', 'Medium', '29. Grid DP', 'Grid DP'),
    ],
  },
  {
    id: 'string-dp',
    name: '30. String DP / Sequence DP',
    pattern: 'String / sequence DP',
    questions: [
      q(1143, 'Longest Common Subsequence', 'Medium', '30. String DP / Sequence DP', 'LCS'),
      q(72, 'Edit Distance', 'Medium', '30. String DP / Sequence DP', 'Edit distance'),
      q(115, 'Distinct Subsequences', 'Hard', '30. String DP / Sequence DP', 'Counting DP'),
      q(583, 'Delete Operation for Two Strings', 'Medium', '30. String DP / Sequence DP', 'LCS'),
      q(97, 'Interleaving String', 'Medium', '30. String DP / Sequence DP', '2D DP'),
      q(1312, 'Minimum Insertion Steps to Make a String Palindrome', 'Hard', '30. String DP / Sequence DP', 'Palindrome DP'),
    ],
  },
  {
    id: 'kadane',
    name: '31. Kadane Pattern',
    pattern: 'Kadane / max-min subarray',
    questions: [
      q(53, 'Maximum Subarray', 'Easy', '31. Kadane Pattern', 'Classic Kadane', 'https://leetcode.com/problems/maximum-subarray/'),
      q(
        900001,
        'Minimum Subarray Sum (Smallest Sum Contiguous Subarray)',
        'Medium',
        '31. Kadane Pattern',
        'Kadane for minimum',
        'https://www.geeksforgeeks.org/problems/smallest-sum-contiguous-subarray/1'
      ),
      q(152, 'Maximum Product Subarray', 'Medium', '31. Kadane Pattern', 'Kadane with min/max product', 'https://leetcode.com/problems/maximum-product-subarray/'),
      q(1186, 'Maximum Subarray Sum with One Deletion', 'Medium', '31. Kadane Pattern', 'Kadane + one deletion', 'https://leetcode.com/problems/maximum-subarray-sum-with-one-deletion/'),
      q(1749, 'Maximum Absolute Sum of Any Subarray', 'Medium', '31. Kadane Pattern', 'Max of |max| and |min| Kadane', 'https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/'),
      q(918, 'Maximum Sum Circular Subarray', 'Medium', '31. Kadane Pattern', 'Circular Kadane', 'https://leetcode.com/problems/maximum-sum-circular-subarray/'),
    ],
  },
];

/** CP Learning extras (moved out of Last Min Prep). */
export const CP_LEARNING_CATEGORIES: LastMinPrepCategory[] = [
  {
    id: 'math',
    name: '1. Math',
    pattern: 'Number theory / geometry / combinatorics',
    questions: [
      q(2523, 'Closest Prime Numbers in Range', 'Medium', '1. Math', 'Prime Numbers'),
      q(3312, 'Sorted GCD Pair Queries', 'Hard', '1. Math', 'GCD'),
      q(1390, 'Four Divisors', 'Medium', '1. Math', 'Divisors'),
      q(1015, 'Smallest Integer Divisible by K', 'Medium', '1. Math', 'Number Theory'),
      q(587, 'Erect the Fence', 'Hard', '1. Math', 'Geometry'),
      q(149, 'Max Points on a Line', 'Hard', '1. Math', 'Coordinate Geometry'),
      q(1359, 'Count All Valid Pickup and Delivery Options', 'Hard', '1. Math', 'Combinatorics'),
      q(3518, 'Smallest Palindromic Rearrangement II', 'Hard', '1. Math', 'Permutations'),
      q(1569, 'Number of Ways to Reorder Array to Get Same BST', 'Hard', '1. Math', 'Binomial Coefficient'),
      q(50, 'Pow(x, n)', 'Medium', '1. Math', 'Fast Power'),
      q(1622, 'Fancy Sequence', 'Hard', '1. Math', 'Modular Arithmetic'),
      q(319, 'Bulb Switcher', 'Medium', '1. Math', 'Mathematical Formula'),
      q(2485, 'Find the Pivot Integer', 'Easy', '1. Math', 'Mathematical Observation'),
      q(1502, 'Can Make Arithmetic Progression From Sequence', 'Easy', '1. Math', 'Arithmetic Progression'),
      q(837, 'New 21 Game', 'Medium', '1. Math', 'Probability'),
      q(2929, 'Distribute Candies Among Children II', 'Medium', '1. Math', 'Inclusion–Exclusion'),
      q(166, 'Fraction to Recurring Decimal', 'Medium', '1. Math', 'Remainder / Modulo'),
      q(258, 'Add Digits', 'Easy', '1. Math', 'Digit Mathematics'),
      q(168, 'Excel Sheet Column Title', 'Easy', '1. Math', 'Base Conversion'),
      q(2081, 'Sum of k-Mirror Numbers', 'Hard', '1. Math', 'Palindrome'),
      q(3337, 'Total Characters in String After Transformations II', 'Hard', '1. Math', 'Matrix Exponentiation'),
      q(3623, 'Count Number of Trapezoids I', 'Medium', '1. Math', 'Prefix Sum / Frequency'),
      q(2033, 'Minimum Operations to Make a Uni-Value Grid', 'Medium', '1. Math', 'Grid Mathematics'),
      q(1266, 'Minimum Time Visiting All Points', 'Easy', '1. Math', 'Distance Formula'),
      q(587, 'Erect the Fence', 'Hard', '1. Math', 'Convex Hull'),
    ],
  },
  {
    id: 'line-sweep',
    name: '2. Line Sweep',
    pattern: 'Events / difference array / priority queue',
    questions: [
      q(1854, 'Maximum Population Year', 'Easy', '2. Line Sweep', 'Basic +1 birth / -1 death'),
      q(1094, 'Car Pooling', 'Medium', '2. Line Sweep', 'Difference array / prefix-sum sweep'),
      q(218, 'The Skyline Problem', 'Hard', '2. Line Sweep', 'Events + priority queue'),
    ],
  },
  {
    id: 'partition-dp',
    name: '3. Partition DP',
    pattern: 'Partition / cut DP',
    questions: [
      q(132, 'Palindrome Partitioning II', 'Hard', '3. Partition DP', 'Basic partition DP'),
      q(1043, 'Partition Array for Maximum Sum', 'Medium', '3. Partition DP', 'Fixed-length partition DP'),
      q(1278, 'Palindrome Partitioning III', 'Hard', '3. Partition DP', 'Partition into exactly k groups'),
    ],
  },
  {
    id: 'digit-dp',
    name: '4. Digit DP',
    pattern: 'Digit DP / tight constraint',
    questions: [
      q(233, 'Number of Digit One', 'Hard', '4. Digit DP', 'Position, tight, count'),
      q(2376, 'Count Special Integers', 'Hard', '4. Digit DP', 'Position, tight, started, mask'),
    ],
  },
  {
    id: 'segment-tree',
    name: '5. Segment Tree',
    pattern: 'Segment tree / lazy / compression',
    questions: [
      q(307, 'Range Sum Query - Mutable', 'Medium', '5. Segment Tree', 'Build + point update + range sum'),
      q(315, 'Count of Smaller Numbers After Self', 'Hard', '5. Segment Tree', 'Coordinate compression + frequency'),
      q(699, 'Falling Squares', 'Hard', '5. Segment Tree', 'Range max + lazy / range update'),
    ],
  },
  {
    id: 'meet-in-the-middle',
    name: '6. Meet in the Middle',
    pattern: 'Split + subset sums / binary search',
    questions: [
      q(1755, 'Closest Subsequence Sum', 'Hard', '6. Meet in the Middle', 'Split + subset sums + binary search'),
      q(2035, 'Partition Array Into Two Arrays to Minimize Sum Difference', 'Hard', '6. Meet in the Middle', 'Equal-size subsets + grouped sums'),
      q(805, 'Split Array With Same Average', 'Hard', '6. Meet in the Middle', 'Average transform + subset matching'),
    ],
  },
  {
    id: 'zero-one-bfs',
    name: '7. 0-1 BFS',
    pattern: 'Deque BFS / 0-1 edge weights',
    questions: [
      q(1368, 'Minimum Cost to Make at Least One Valid Path in a Grid', 'Hard', '7. 0-1 BFS', '0/1 edges + deque front/back'),
      q(2290, 'Minimum Obstacle Removal to Reach Corner', 'Hard', '7. 0-1 BFS', 'Grid shortest path with 0/1 cost'),
    ],
  },
  {
    id: 'bitmask-dp',
    name: '8. Bitmask DP',
    pattern: 'Mask DP / submask / profile',
    questions: [
      q(1879, 'Minimum XOR Sum of Two Arrays', 'Hard', '8. Bitmask DP', 'Matching-Based'),
      q(943, 'Find the Shortest Superstring', 'Hard', '8. Bitmask DP', 'Hamiltonian Path/Cycle'),
      q(1799, 'Maximize Score After N Operations', 'Hard', '8. Bitmask DP', 'Pairing Values'),
      q(1494, 'Parallel Courses II', 'Hard', '8. Bitmask DP', 'DAG + Breaking into Groups'),
      q(1349, 'Maximum Students Taking Exam', 'Hard', '8. Bitmask DP', 'Profile DP'),
      q(1681, 'Minimum Incompatibility', 'Hard', '8. Bitmask DP', 'Submask Decomposition'),
    ],
  },
  {
    id: 'advanced-graphs',
    name: '9. Advanced Graphs',
    pattern: 'Eulerian / bipartite / Hamiltonian',
    questions: [
      q(332, 'Reconstruct Itinerary', 'Hard', '9. Advanced Graphs', 'Eulerian Path'),
      q(785, 'Is Graph Bipartite?', 'Medium', '9. Advanced Graphs', 'Bipartite Graph'),
      q(847, 'Shortest Path Visiting All Nodes', 'Hard', '9. Advanced Graphs', 'Hamiltonian Path'),
    ],
  },
  {
    id: 'advanced-strings',
    name: '10. Advanced Strings',
    pattern: 'Hashing / KMP / Z / Manacher / SAM',
    questions: [
      q(1044, 'Longest Duplicate Substring', 'Hard', '10. Advanced Strings', 'Rolling Hash'),
      q(1392, 'Longest Happy Prefix', 'Hard', '10. Advanced Strings', 'KMP Algorithm'),
      q(2223, 'Sum of Scores of Built Strings', 'Hard', '10. Advanced Strings', 'Z Algorithm'),
      q(5, 'Longest Palindromic Substring', 'Medium', '10. Advanced Strings', "Manacher's Algorithm"),
      q(1923, 'Longest Common Subpath', 'Hard', '10. Advanced Strings', 'Suffix Automaton'),
      q(899, 'Orderly Queue', 'Hard', '10. Advanced Strings', "Booth's Algorithm"),
    ],
  },
  {
    id: 'advanced-range-xor',
    name: '11. Advanced Range/XOR Algorithms',
    pattern: 'XOR basis / sparse table / Mo’s',
    questions: [
      q(3630, 'Partition Array for Maximum XOR and AND', 'Hard', '11. Advanced Range/XOR Algorithms', 'XOR Basis / XOR Space'),
      q(2104, 'Sum of Subarray Ranges', 'Medium', '11. Advanced Range/XOR Algorithms', 'Sparse Table'),
      q(1906, 'Minimum Absolute Difference Queries', 'Medium', '11. Advanced Range/XOR Algorithms', "Mo's Algorithm"),
    ],
  },
  {
    id: 'binary-lifting',
    name: '12. Binary Lifting',
    pattern: 'Ancestor jumps / LCA / path queries',
    questions: [
      q(1483, 'Kth Ancestor of a Tree Node', 'Hard', '12. Binary Lifting', 'Binary lifting table + 2^j jumps'),
      q(3559, 'Number of Ways to Assign Edge Weights II', 'Hard', '12. Binary Lifting', 'LCA + binary lifting + path distance'),
      q(3534, 'Path Existence Queries in a Graph II', 'Hard', '12. Binary Lifting', 'Advanced binary lifting for path/query'),
    ],
  },
];

export function getQuestionsFromCategories(
  categories: LastMinPrepCategory[]
): LastMinPrepQuestion[] {
  return categories.flatMap((c) => c.questions);
}

export function getUniqueQuestionsFromCategories(
  categories: LastMinPrepCategory[]
): LastMinPrepQuestion[] {
  const map = new Map<number, LastMinPrepQuestion>();
  for (const q of getQuestionsFromCategories(categories)) {
    if (!map.has(q.leetcodeId)) map.set(q.leetcodeId, q);
  }
  return Array.from(map.values());
}

/**
 * Deterministically picks `count` questions for a given day — same picks for
 * everyone all day, a different set once the date rolls over. Exactly one of
 * the picks is a Hard question (when one is available), the rest are drawn
 * from the remaining (non-Hard) questions, and every pick comes from a
 * different broad topic (falling back to repeats only if the pool can't
 * cover `count` distinct topics). Questions whose `leetcodeId` is in
 * `excludeIds` (e.g. already marked Done, or already solved on LeetCode) are
 * dropped from the pool entirely before picking — even if that means
 * returning fewer than `count` picks.
 */
export function getDailyPicks(
  questions: LastMinPrepQuestion[],
  count: number,
  dateKey: string = new Date().toISOString().slice(0, 10),
  excludeIds: Set<number> = new Set()
): LastMinPrepQuestion[] {
  const pool = excludeIds.size > 0 ? questions.filter((q) => !excludeIds.has(q.leetcodeId)) : questions;
  if (pool.length === 0) return [];
  const rng = mulberry32(hashString(dateKey));

  const hards = pool.filter((q) => q.difficulty === 'Hard');
  const others = pool.filter((q) => q.difficulty !== 'Hard');

  const picks: LastMinPrepQuestion[] = [];
  const usedTopics = new Set<string>();

  const takeDistinctTopics = (candidates: LastMinPrepQuestion[], maxNew: number) => {
    let added = 0;
    for (const q of candidates) {
      if (added >= maxNew || picks.length >= count) break;
      const topic = getBroadTopic(q.pattern);
      if (usedTopics.has(topic)) continue;
      usedTopics.add(topic);
      picks.push(q);
      added++;
    }
  };

  if (hards.length > 0) {
    takeDistinctTopics(seededShuffle(hards, rng), 1);
  }

  const otherPool = hards.length > 0 ? others : pool;
  takeDistinctTopics(seededShuffle(otherPool, rng), count - picks.length);

  // Not enough distinct topics to fill every slot — top up with repeats
  // (still within `pool`, so excluded questions never get reintroduced)
  // rather than returning fewer than `count` picks.
  if (picks.length < count) {
    const pickedIds = new Set(picks.map((q) => q.leetcodeId));
    for (const q of seededShuffle(pool, rng)) {
      if (picks.length >= count) break;
      if (pickedIds.has(q.leetcodeId)) continue;
      pickedIds.add(q.leetcodeId);
      picks.push(q);
    }
  }

  return seededShuffle(picks, rng);
}

/** How many daily picks to take from each difficulty, e.g. `{ Medium: 4, Hard: 1 }`. */
export type DailyPickMix = Partial<Record<PrepDifficulty, number>>;

/** Minimum number of days before an unsolved question can come up again. */
const DAILY_MIX_CYCLE_DAYS = 14;

/** Calendar date in the user's own timezone, as YYYY-MM-DD. */
export function localDateKey(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Picks a fixed difficulty mix for the day, skipping everything in `excludeIds`.
 *
 * Each difficulty is dealt into 14 random groups and each day draws from its own
 * group, so questions don't repeat within 14 days. Only when a group has too few
 * unsolved questions left does it borrow from other groups, which shortens that gap. A difficulty that
 * has run out returns fewer picks; it is never swapped for another difficulty.
 * Distinct topics are preferred.
 */
export function getDailyMixPicks(
  questions: LastMinPrepQuestion[],
  mix: DailyPickMix,
  dateKey: string,
  excludeIds: Set<number> = new Set()
): LastMinPrepQuestion[] {
  const dayNumber = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000);
  const group = dayNumber % DAILY_MIX_CYCLE_DAYS;
  const picks: LastMinPrepQuestion[] = [];
  const usedTopics = new Set<string>();

  for (const difficulty of ['Easy', 'Medium', 'Hard'] as const) {
    const count = mix[difficulty] ?? 0;
    if (count === 0) continue;

    // Group and order before excluding, so solving one question never
    // reshuffles the others.
    const dealt = seededShuffle(
      questions.filter((q) => q.difficulty === difficulty),
      mulberry32(hashString(`daily-mix-${difficulty}`))
    );
    const rng = mulberry32(hashString(`${dateKey}-${difficulty}`));
    // Today's group first, then the groups furthest from today in the cycle, so
    // a borrowed question isn't one shown yesterday or due tomorrow.
    const half = DAILY_MIX_CYCLE_DAYS / 2;
    const offsets = [0, half];
    for (let i = 1; i < half; i++) offsets.push(half - i, half + i);
    const sources = offsets.map((offset) =>
      seededShuffle(
        dealt.filter((_, i) => i % DAILY_MIX_CYCLE_DAYS === (group + offset) % DAILY_MIX_CYCLE_DAYS),
        rng
      )
    );

    const chosen: LastMinPrepQuestion[] = [];
    for (const source of sources) {
      const available = source.filter((q) => !excludeIds.has(q.leetcodeId));
      for (const allowRepeatTopic of [false, true]) {
        for (const q of available) {
          if (chosen.length >= count) break;
          const topic = getBroadTopic(q.pattern);
          if (chosen.includes(q) || (!allowRepeatTopic && usedTopics.has(topic))) continue;
          usedTopics.add(topic);
          chosen.push(q);
        }
      }
    }
    picks.push(...chosen);
  }

  return picks;
}

export function getAllLastMinPrepQuestions(): LastMinPrepQuestion[] {
  return getQuestionsFromCategories(LAST_MIN_PREP_CATEGORIES);
}

/** Unique by leetcode id (347 appears in two categories). */
export function getUniqueLastMinPrepQuestions(): LastMinPrepQuestion[] {
  return getUniqueQuestionsFromCategories(LAST_MIN_PREP_CATEGORIES);
}

export function getAllCpLearningQuestions(): LastMinPrepQuestion[] {
  return getQuestionsFromCategories(CP_LEARNING_CATEGORIES);
}

export function getUniqueCpLearningQuestions(): LastMinPrepQuestion[] {
  return getUniqueQuestionsFromCategories(CP_LEARNING_CATEGORIES);
}

export function lastMinPrepLeetcodeUrl(title: string, leetcodeId: number, url?: string): string {
  if (url) return url;
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return `https://leetcode.com/problems/${slug}/`;
}

export function getPrepQuestionUrl(question: LastMinPrepQuestion): string {
  return lastMinPrepLeetcodeUrl(question.title, question.leetcodeId, question.url);
}

export function emptyPrepProgress(userId: string, leetcodeId: number): LastMinPrepProgress {
  return {
    leetcode_id: leetcodeId,
    user_id: userId,
    status: 'todo',
    notes: '',
    updated_at: new Date().toISOString(),
  };
}

function storageKey(userId: string): string {
  return `last_min_prep_${userId}`;
}

export function loadLastMinPrepProgress(userId: string): LastMinPrepProgress[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) || '[]');
  } catch {
    return [];
  }
}

export function saveLastMinPrepProgress(userId: string, rows: LastMinPrepProgress[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(storageKey(userId), JSON.stringify(rows));
}

export function clearLastMinPrepProgress(userId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(storageKey(userId));
}

export function mergeLastMinPrepProgress(
  local: LastMinPrepProgress[],
  remote: LastMinPrepProgress[]
): LastMinPrepProgress[] {
  const map = new Map<number, LastMinPrepProgress>();
  for (const row of [...local, ...remote]) {
    const existing = map.get(row.leetcode_id);
    if (!existing || row.updated_at > existing.updated_at) {
      map.set(row.leetcode_id, row);
    }
  }
  return Array.from(map.values());
}

export function progressMapFromRows(
  rows: LastMinPrepProgress[]
): Map<number, LastMinPrepProgress> {
  const map = new Map<number, LastMinPrepProgress>();
  for (const row of rows) map.set(row.leetcode_id, row);
  return map;
}

export function getPrepStats(
  rows: LastMinPrepProgress[],
  questionsOrTotal: LastMinPrepQuestion[] | number
) {
  const map = progressMapFromRows(rows);
  if (typeof questionsOrTotal === 'number') {
    let done = 0;
    let revise = 0;
    for (const row of map.values()) {
      if (row.status === 'done') done++;
      else if (row.status === 'revise') revise++;
    }
    const totalUnique = questionsOrTotal;
    const todo = Math.max(0, totalUnique - done - revise);
    return { done, revise, todo, total: totalUnique, tracked: map.size };
  }

  const uniqueIds = new Set(questionsOrTotal.map((q) => q.leetcodeId));
  let done = 0;
  let revise = 0;
  for (const id of uniqueIds) {
    const status = map.get(id)?.status ?? 'todo';
    if (status === 'done') done++;
    else if (status === 'revise') revise++;
  }
  const totalUnique = uniqueIds.size;
  const todo = Math.max(0, totalUnique - done - revise);
  return { done, revise, todo, total: totalUnique, tracked: map.size };
}
