const item = (title, id) => ({ title, id });

export const CURRICULUM = {
  chapters: [
    {
      title: 'Foundations',
      lessons: [
        item('Big-O Notation', 'big-o'),
        item('Memory & Pointers', 'memory'),
        item('Recursion', 'recursion'),
        item('Divide & Conquer', 'divide-and-conquer'),
      ],
    },
    {
      title: 'Arrays & Strings',
      lessons: [
        item('Arrays', 'arrays'),
        item('Dynamic Arrays', 'dynamic-arrays'),
        item('Two Pointers', 'two-pointers'),
        item('Sliding Window', 'sliding-window'),
        item('Prefix Sums', 'prefix-sums'),
        item('Maximum Subarray', 'maximum-subarray'),
        item('Merge Intervals', 'merge-intervals'),
        item('Pattern Matching', 'pattern-matching'),
        item('KMP Search', 'kmp'),
        item('2D Arrays', 'matrices'),
      ],
    },
    {
      title: 'Linked Lists',
      lessons: [
        item('Singly Linked Lists', 'linked-lists'),
        item('Doubly Linked Lists', 'doubly-linked-lists'),
        item('Fast & Slow Pointers', 'fast-slow'),
        item('Reversing a List', 'reversing-a-list'),
        item('Merging Sorted Lists', 'merge-sorted-lists'),
        item('LRU Cache', 'lru-cache'),
      ],
    },
    {
      title: 'Stacks & Queues',
      lessons: [
        item('Stacks', 'stacks'),
        item('Balanced Brackets', 'balanced-brackets'),
        item('Queues', 'queues'),
        item('Circular Buffer', 'circular-buffer'),
        item('Deques', 'deques'),
        item('Monotonic Stack', 'monotonic-stack'),
        item('Monotonic Queue', 'monotonic-queue'),
      ],
    },
    {
      title: 'Hashing',
      lessons: [
        item('Hash Tables', 'hash-tables'),
        item('Collision Handling', 'collision-handling'),
        item('Resizing & Rehashing', 'resizing'),
        item('Sets & Maps', 'sets-and-maps'),
        item('Bloom Filters', 'bloom-filters'),
      ],
    },
    {
      title: 'Trees',
      lessons: [
        item('Binary Trees', 'binary-trees'),
        item('Tree Traversals', 'tree-traversals'),
        item('Lowest Common Ancestor', 'lowest-common-ancestor'),
        item('Binary Search Trees', 'binary-search-trees'),
        item('BST Deletion', 'bst-deletion'),
        item('Balanced Trees', 'balanced-trees'),
        item('Tries', 'tries'),
        item('Segment Trees', 'segment-trees'),
      ],
    },
    {
      title: 'Heaps',
      lessons: [
        item('Binary Heaps', 'binary-heaps'),
        item('Building a Heap', 'building-a-heap'),
        item('Priority Queues', 'priority-queues'),
        item('Top-K Problems', 'top-k'),
        item('Median of a Stream', 'median-of-a-stream'),
        item('Heap Sort', 'heap-sort'),
      ],
    },
    {
      title: 'Graphs',
      lessons: [
        item('Graph Representation', 'graph-representation'),
        item('Breadth-First Search', 'breadth-first-search'),
        item('Depth-First Search', 'depth-first-search'),
        item('Connected Components', 'connected-components'),
        item('Cycle Detection', 'cycle-detection'),
        item('Topological Sort', 'topological-sort'),
        item('Strongly Connected Components', 'strongly-connected-components'),
        item('Shortest Paths', 'shortest-paths'),
        item('Bellman–Ford', 'bellman-ford'),
        item('Floyd–Warshall', 'floyd-warshall'),
        item('Union-Find', 'union-find'),
        item('Minimum Spanning Trees', 'minimum-spanning-trees'),
        item('Prim’s Algorithm', 'prims-algorithm'),
      ],
    },
    {
      title: 'Sorting & Searching',
      lessons: [
        item('Binary Search', 'binary-search'),
        item('Binary Search on the Answer', 'binary-search-on-answer'),
        item('Simple Sorts', 'simple-sorts'),
        item('Merge Sort', 'merge-sort'),
        item('Quick Sort', 'quick-sort'),
        item('Quickselect', 'quickselect'),
        item('Counting & Radix Sort', 'counting-radix-sort'),
        item('Stability & the Sorting Limit', 'stability-and-limits'),
      ],
    },
    {
      title: 'Greedy Algorithms',
      lessons: [
        item('Interval Scheduling', 'interval-scheduling'),
        item('Huffman Coding', 'huffman-coding'),
        item('When Greedy Fails', 'when-greedy-fails'),
      ],
    },
    {
      title: 'Backtracking',
      lessons: [
        item('Subsets', 'subsets'),
        item('Permutations', 'permutations'),
        item('N-Queens', 'n-queens'),
        item('Solving a Maze', 'maze'),
      ],
    },
    {
      title: 'Dynamic Programming',
      lessons: [
        item('Memoization', 'memoization'),
        item('Tabulation', 'tabulation'),
        item('Grid Paths', 'grid-paths'),
        item('Knapsack', 'knapsack'),
        item('Coin Change', 'coin-change'),
        item('Longest Increasing Subsequence', 'longest-increasing-subsequence'),
        item('Sequences', 'sequences'),
        item('Edit Distance', 'edit-distance'),
      ],
    },
    {
      title: 'Bit Manipulation',
      lessons: [
        item('Bits & Masks', 'bits-and-masks'),
        item('Bit Tricks', 'bit-tricks'),
        item('Bitsets', 'bitsets'),
      ],
    },
    {
      title: 'Hard Problems',
      lessons: [item('P vs NP', 'p-vs-np')],
    },
  ],
};

export const TOTAL_LESSONS = CURRICULUM.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
export const ACTIVE_LESSON_IDS = CURRICULUM.chapters.flatMap((ch) =>
  ch.lessons.filter((l) => l.id).map((l) => l.id)
);

export const DEFAULT_LESSON_ID = 'big-o';

export function getLessonTitle(id) {
  for (const ch of CURRICULUM.chapters) {
    const found = ch.lessons.find((l) => l.id === id);
    if (found) return found.title;
  }
  return null;
}

export function getLessonLocation(id) {
  for (const [chapterIdx, ch] of CURRICULUM.chapters.entries()) {
    const lessonIdx = ch.lessons.findIndex((l) => l.id === id);
    if (lessonIdx >= 0) return { chapter: chapterIdx, lesson: lessonIdx };
  }
  return null;
}

const DONE_KEY = 'algolab:done';
const RECENT_KEY = 'algolab:recent';

let doneSet = new Set();
try {
  doneSet = new Set(JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]'));
} catch {}

export const isLessonDone = (id) => doneSet.has(id);
export const getDoneCount = () => doneSet.size;

export function markLessonDone(id) {
  if (doneSet.has(id)) return false;
  doneSet.add(id);
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify([...doneSet]));
  } catch {}
  return true;
}

let recentList = [];
try {
  const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
  if (Array.isArray(parsed)) {
    recentList = parsed.filter((r) => r && typeof r.id === 'string' && Number.isInteger(r.step));
  }
} catch {}

export const getRecentLessons = () => recentList;

export function recordRecentLesson(id, step) {
  recentList = [{ id, step }, ...recentList.filter((r) => r.id !== id)].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recentList));
  } catch {}
}
