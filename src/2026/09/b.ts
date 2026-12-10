import {readLines, isNotValid} from "#utils";

type Trace = {id: string; connections: Array<Array<number>>; value: number};

const traces: {[key: string]: Trace} = {
    "|": {
        id: "|",
        connections: [
            [-1, 0],
            [1, 0],
        ],
        value: 2,
    },
    "-": {
        id: "-",
        connections: [
            [0, -1],
            [0, 1],
        ],
        value: 3,
    },
    L: {
        id: "L",

        connections: [
            [-1, 0],
            [0, 1],
        ],
        value: 11,
    },
    J: {
        id: "J",
        connections: [
            [-1, 0],
            [0, -1],
        ],
        value: 13,
    },
    "7": {
        id: "7",
        connections: [
            [0, -1],
            [1, 0],
        ],
        value: 7,
    },
    F: {
        id: "F",
        connections: [
            [0, 1],
            [1, 0],
        ],
        value: 5,
    },
};

const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
];

export function solve(isTest: boolean = false) {
    const grid = readLines(import.meta.filename, isTest).map((line) => line.split(""));
    const tiles = grid.flat().filter((t) => t !== "#").length;
    let stack: number[][] = [];
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            if (grid[row][col] === ".") {
                stack.push([row, col]);
            }
        }
    }
    const solved = search(grid, tiles, stack)!;

    let ms = 0;
    for (let row = 0; row < solved.length; row++) {
        for (let col = 0; col < solved[0].length; col++) {
            let t = solved[row][col];
            if (traces[t]) {
                ms += (1 + row + col * 1000) * traces[t].value;
            }
        }
    }
    return ms;
}

function search(grid: string[][], tiles: number, stack: number[][]): string[][] | undefined {
    while (stack.length) {
        let [row, col] = stack.pop()!;
        if (grid[row][col] !== ".") {
            continue;
        }

        let candidates = getCandidates(row, col, grid, tiles);
        if (candidates.length === 0) {
            return undefined;
        }

        if (candidates.length === 1) {
            grid[row][col] = candidates[0];
            stack.push(...damagedNeighbours(row, col, grid));
        }
    }

    let best: {row: number; col: number; candidates: string[]} | undefined;
    scan: for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            if (grid[row][col] !== ".") {
                continue;
            }

            let candidates = getCandidates(row, col, grid, tiles);
            if (candidates.length === 0) {
                return undefined;
            }

            if (!best || candidates.length < best.candidates.length) {
                best = {row, col, candidates};
                if (candidates.length <= 2) {
                    break scan;
                }
            }
        }
    }

    if (!best) {
        return grid;
    }

    for (const shape of best.candidates) {
        let copy = grid.map((line) => [...line]);
        copy[best.row][best.col] = shape;
        let result = search(copy, tiles, damagedNeighbours(best.row, best.col, copy));
        if (result) {
            return result;
        }
    }
    return undefined;
}

function damagedNeighbours(row: number, col: number, grid: string[][]) {
    return directions
        .map(([x, y]) => [row + x, col + y])
        .filter(([r, c]) => !isNotValid(r, c, grid) && grid[r][c] === ".");
}

function getCandidates(row: number, col: number, grid: string[][], tiles: number) {
    let candidates: string[] = [];
    for (const trace of Object.values(traces)) {
        let fits = directions.every(([x, y]) => {
            let uses = trace.connections.some(([cx, cy]) => cx === x && cy === y);
            if (isNotValid(row + x, col + y, grid)) {
                return !uses;
            }

            let n = grid[row + x][col + y];
            let pointsBack =
                traces[n]?.connections.some(([cx, cy]) => cx === -x && cy === -y) ?? false;
            return n === "." || uses === pointsBack;
        });

        if (!fits) {
            continue;
        }

        let [[x1, y1], [x2, y2]] = trace.connections;
        if (!traces[grid[row + x2][col + y2]]) {
            candidates.push(trace.id);
            continue;
        }

        let [prevRow, prevCol] = [row, col];
        let [curRow, curCol] = [row + x1, col + y1];
        let length = 1;
        let closesSmallLoop = false;
        while (traces[grid[curRow][curCol]]) {
            length++;
            if (curRow === row + x2 && curCol === col + y2) {
                closesSmallLoop = length < tiles;
                break;
            }

            let next = traces[grid[curRow][curCol]].connections
                .map(([x, y]) => [curRow + x, curCol + y])
                .find(([r, c]) => r !== prevRow || c !== prevCol)!;
            [prevRow, prevCol] = [curRow, curCol];
            [curRow, curCol] = next;
        }

        if (!closesSmallLoop) {
            candidates.push(trace.id);
        }
    }
    return candidates;
}