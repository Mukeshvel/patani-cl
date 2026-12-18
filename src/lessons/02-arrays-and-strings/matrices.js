import { createTableScene } from './_scene.js';
import { createStepCard, createFactsCard } from '../../ui/cards.js';

const ROWS = 3;
const COLS = 4;
const VALUES = Object.fromEntries(
  Array.from({ length: ROWS * COLS }, (_, i) => [`${Math.floor(i / COLS)},${i % COLS}`, i])
);
const rowCells = (r) => Array.from({ length: COLS }, (_, c) => `${r},${c}`);
const colCells = (c) => Array.from({ length: ROWS }, (_, r) => `${r},${c}`);

export const matricesLesson = {
  id: "matrices",
  title: "2D Arrays",
  createScene: (container) => createTableScene(container, {
    rows: ROWS,
    cols: COLS,
    across: ['0', '1', '2', '3'],
    down: ['row 0', 'row 1', 'row 2'],
  }),
  cards: [createStepCard, createFactsCard("Finding a cell")],
  steps: [
  {
    "label": "Rows and columns",
    "kind": "Concept",
    "body": [
      "An array has one index. A <strong>matrix</strong>, or 2D array, has two: a row and a column. Images, game boards, spreadsheets and maps are all stored this way.",
      "This one has 3 rows and 4 columns: twelve cells."
    ],
    "state": {
      "values": VALUES
    },
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "–"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": "–",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Two numbers find a cell",
    "kind": "Access",
    "body": [
      "Give a row and a column and you have the cell: row 1, column 2. As with a plain array, nothing is searched. It is still O(1)."
    ],
    "state": {
      "values": VALUES,
      "lit": [...rowCells(1), ...colCells(2)],
      "found": ['1,2'],
      "say": { "at": '1,2', "text": 'row 1, column 2' }
    },
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "1, 2"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": 6,
          "active": true
        }
      ]
    }
  },
  {
    "label": "Really one long row",
    "kind": "Storage",
    "body": [
      "Memory has no second dimension. The rows are simply laid end to end: row 0, then row 1, then row 2.",
      "So a cell’s real position is <strong>row × width + column</strong>. Row 1, column 2 is at 1 × 4 + 2 = 6, which is the number written on it."
    ],
    "state": {
      "values": VALUES,
      "lit": rowCells(1),
      "say": { "at": '1,3', "text": 'row 1 is 4 to 7' }
    },
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "1, 2"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": 6,
          "active": true
        }
      ],
      "note": "The number in each cell is its place in memory."
    }
  },
  {
    "label": "Which way you walk matters",
    "kind": "Traverse",
    "body": [
      "Walking along a row visits cells that sit side by side in memory. Walking down a column jumps four places each time.",
      "Both visit every cell, but on a large matrix the row-by-row walk can be several times faster, because computers read memory in neighbouring chunks."
    ],
    "state": {
      "values": VALUES,
      "lit": colCells(2),
      "say": { "at": '1,2', "text": 'every fourth cell' }
    },
    "note": {
      "title": "Rule of thumb",
      "text": "Loop over rows on the outside, columns on the inside."
    },
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "column 2"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": "2, 6, 10",
          "active": true
        }
      ]
    }
  },
  {
    "label": "Neighbours",
    "kind": "Pattern",
    "body": [
      "A cell’s neighbours are one step away in each direction: up, down, left, right. Add or subtract 1 from the row or the column.",
      "That turns a grid into a graph without storing a single edge, which is how mazes, flood fills and many dynamic-programming tables are handled."
    ],
    "state": {
      "values": VALUES,
      "lit": ['0,1', '2,1', '1,0', '1,2'],
      "found": ['1,1'],
      "say": { "at": '1,1', "text": 'four neighbours' }
    },
    "facts": {
      "rows": [
        {
          "label": "Size",
          "value": "3 rows × 4 columns"
        },
        {
          "label": "Cell",
          "value": "1, 1"
        },
        {
          "label": "Place in memory",
          "detail": "row × 4 + column",
          "value": 5,
          "active": true
        }
      ],
      "note": "Check the edges: corner cells have only two."
    }
  }
],
};
