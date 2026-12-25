import {
  LastMinPrepCategory,
  LastMinPrepProgress,
  LastMinPrepQuestion,
} from './last-min-prep';

export type HundredHardPrepProgress = LastMinPrepProgress;

function q(leetcodeId: number, title: string, pattern: string): LastMinPrepQuestion {
  return { leetcodeId, title, difficulty: 'Hard', category: 'Hard Questions', pattern };
}

/** Raw 99-entry source list (the pasted 50-day plan, minus one unverifiable non-LeetCode item); duplicates collapse via mergedQuestions() below. */
const RAW_QUESTIONS: LastMinPrepQuestion[] = [
  q(4, 'Median of Two Sorted Arrays', 'Binary search'),
  q(312, 'Burst Balloons', 'Interval DP'),
  q(42, 'Trapping Rain Water', 'Two pointers / stack'),
  q(126, 'Word Ladder II', 'BFS + backtracking'),
  q(10, 'Regular Expression Matching', 'String DP'),
  q(239, 'Sliding Window Maximum', 'Monotonic deque'),
  q(23, 'Merge k Sorted Lists', 'Heap / merge'),
  q(135, 'Candy', 'Greedy two-pass'),
  q(76, 'Minimum Window Substring', 'Sliding window'),
  q(301, 'Remove Invalid Parentheses', 'BFS / backtracking'),
  q(37, 'Sudoku Solver', 'Backtracking'),
  q(174, 'Dungeon Game', '2D DP (reverse)'),
  q(84, 'Largest Rectangle in Histogram', 'Monotonic stack'),
  q(1192, 'Critical Connections in a Network', 'Tarjan bridges'),
  q(72, 'Edit Distance', 'String DP'),
  q(218, 'The Skyline Problem', 'Sweep line + heap'),
  q(41, 'First Missing Positive', 'Array index placement'),
  q(212, 'Word Search II', 'Trie + backtracking'),
  q(85, 'Maximal Rectangle', 'Monotonic stack'),
  q(871, 'Minimum Number of Refueling Stops', 'Greedy heap / DP'),
  q(44, 'Wildcard Matching', 'String DP'),
  q(297, 'Serialize and Deserialize Binary Tree', 'Tree design'),
  q(132, 'Palindrome Partitioning II', 'String DP'),
  q(321, 'Create Maximum Number', 'Monotonic stack + merge'),
  q(51, 'N-Queens', 'Backtracking'),
  q(315, 'Count of Smaller Numbers After Self', 'BIT / merge sort'),
  q(97, 'Interleaving String', 'String DP'),
  q(460, 'LFU Cache', 'Design / hash + freq buckets'),
  q(32, 'Longest Valid Parentheses', 'Stack / DP'),
  q(514, 'Freedom Trail', 'DP on rotations'),
  q(68, 'Text Justification', 'Greedy simulation'),
  q(803, 'Bricks Falling When Hit', 'DSU reverse'),
  q(115, 'Distinct Subsequences', 'String DP'),
  q(1235, 'Maximum Profit in Job Scheduling', 'DP + binary search'),
  q(25, 'Reverse Nodes in k-Group', 'Linked list'),
  q(664, 'Strange Printer', 'Interval DP'),
  q(123, 'Best Time to Buy and Sell Stock III', 'State machine DP'),
  q(857, 'Minimum Cost to Hire K Workers', 'Greedy heap'),
  q(660, 'Remove 9', 'Base conversion math'),
  q(214, 'Shortest Palindrome', 'KMP'),
  q(154, 'Find Minimum in Rotated Sorted Array II', 'Binary search'),
  q(269, 'Alien Dictionary', 'Topological sort'),
  q(140, 'Word Break II', 'DP + backtracking'),
  q(715, 'Range Module', 'Ordered intervals / design'),
  q(943, 'Find the Shortest Superstring', 'Bitmask DP'),
  q(1610, 'Maximum Number of Visible Points', 'Geometry + sliding window'),
  q(472, 'Concatenated Words', 'Trie / DP'),
  q(410, 'Split Array Largest Sum', 'Binary search on answer'),
  q(727, 'Minimum Window Subsequence', 'Two pointers DP'),
  q(336, 'Palindrome Pairs', 'Trie / hash'),
  q(632, 'Smallest Range Covering Elements from K Lists', 'Heap / pointers'),
  q(403, 'Frog Jump', 'DP / memo'),
  q(588, 'Design In-Memory File System', 'Trie design'),
  q(164, 'Maximum Gap', 'Bucket sort / radix'),
  q(452, 'Minimum Number of Arrows to Burst Balloons', 'Interval greedy'),
  q(1095, 'Find in Mountain Array', 'Binary search'),
  q(895, 'Maximum Frequency Stack', 'Design / stack of stacks'),
  q(327, 'Count of Range Sum', 'Merge sort / BIT'),
  q(124, 'Binary Tree Maximum Path Sum', 'Tree DFS DP'),
  q(149, 'Max Points on a Line', 'Geometry / hashing slopes'),
  q(1326, 'Minimum Number of Taps to Open to Water a Garden', 'Greedy interval jump'),
  q(273, 'Integer to English Words', 'String construction'),
  q(980, 'Unique Paths III', 'Backtracking'),
  q(224, 'Basic Calculator', 'Stack expression eval'),
  q(668, 'Kth Smallest Number in Multiplication Table', 'Binary search on answer'),
  q(1000, 'Minimum Cost to Merge Stones', 'Interval DP'),
  q(968, 'Binary Tree Cameras', 'Tree greedy DP'),
  q(493, 'Reverse Pairs', 'Merge sort / BIT'),
  q(99, 'Recover Binary Search Tree', 'Inorder traversal'),
  q(1751, 'Maximum Number of Events That Can Be Attended II', 'DP + binary search'),
  q(847, 'Shortest Path Visiting All Nodes', 'BFS bitmask'),
  q(689, 'Maximum Sum of 3 Non-Overlapping Subarrays', 'Prefix sum DP'),
  q(1994, 'The Number of Good Subsets', 'Bitmask DP'),
  q(778, 'Swim in Rising Water', 'Binary search + BFS / heap'),
  q(546, 'Remove Boxes', 'Interval DP (3D)'),
  q(1335, 'Minimum Difficulty of a Job Schedule', 'Partition DP'),
  q(1547, 'Minimum Cost to Cut a Stick', 'Interval DP'),
  q(1269, 'Number of Ways to Stay in the Same Place After Some Steps', 'DP with bounds'),
  q(1793, 'Maximum Score of a Good Subarray', 'Two pointers greedy'),
  q(827, 'Making a Large Island', 'DSU / island labeling'),
  q(719, 'Find the K-th Smallest Pair Distance', 'Binary search on answer'),
  q(1235, 'Maximum Profit in Job Scheduling', 'DP + binary search'),
  q(857, 'Minimum Cost to Hire K Workers', 'Greedy heap'),
  q(1639, 'Number of Ways to Form a Target String Given a Dictionary', 'Counting DP'),
  q(329, 'Longest Increasing Path in a Matrix', 'DFS memo'),
  q(871, 'Minimum Number of Refueling Stops', 'Greedy heap / DP'),
  q(1349, 'Maximum Students Taking Exam', 'Bitmask DP'),
  q(1595, 'Minimum Cost to Connect Two Groups of Points', 'Bitmask DP'),
  q(1312, 'Minimum Insertion Steps to Make a String Palindrome', 'String DP'),
  q(920, 'Number of Music Playlists', 'Combinatorics DP'),
  q(1368, 'Minimum Cost to Make at Least One Valid Path in a Grid', '0-1 BFS'),
  q(1293, 'Shortest Path in a Grid with Obstacles Elimination', 'BFS with state'),
  q(1601, 'Maximum Number of Achievable Transfer Requests', 'Bitmask brute force'),
  q(2172, 'Maximum AND Sum of Array', 'Bitmask DP'),
  q(1896, 'Minimum Cost to Change the Final Value of Expression', 'Tree DP on expression'),
  q(312, 'Burst Balloons', 'Interval DP'),
  q(2071, 'Maximum Number of Tasks You Can Assign', 'Binary search + greedy'),
];

function mergedQuestions(): LastMinPrepQuestion[] {
  const byId = new Map<number, LastMinPrepQuestion>();
  for (const question of RAW_QUESTIONS) {
    if (!byId.has(question.leetcodeId)) byId.set(question.leetcodeId, question);
  }
  return [...byId.values()];
}

export const HUNDRED_HARD_CATEGORIES: LastMinPrepCategory[] = [
  {
    id: 'hundred-hard-questions',
    name: 'Hard Questions',
    pattern: '100-question daily-plan mix, deduped',
    questions: mergedQuestions(),
  },
];

export function getHundredHardQuestions(): LastMinPrepQuestion[] {
  return HUNDRED_HARD_CATEGORIES.flatMap((c) => c.questions);
}

const STORAGE_PREFIX = 'hundred_hard_prep_';

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

export function loadHundredHardPrepProgress(userId: string): HundredHardPrepProgress[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) || '[]');
  } catch {
    return [];
  }
}

export function saveHundredHardPrepProgress(userId: string, rows: HundredHardPrepProgress[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(storageKey(userId), JSON.stringify(rows));
}
