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

    let stack: number[][] = [];
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            if (grid[row][col] === ".") {
                stack.push([row, col]);
            }
        }
    }

    while (stack.length) {
        let [row, col] = stack.pop()!;
        if (grid[row][col] !== ".") {
            continue;
        }

        let shape = getShape(row, col, grid);
        if (!shape) {
            continue;
        }

        grid[row][col] = shape;
        for (const [x, y] of directions) {
            if (!isNotValid(row + x, col + y, grid) && grid[row + x][col + y] === ".") {
                stack.push([row + x, col + y]);
            }
        }
    }

    let ms = 0;
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[0].length; col++) {
            let t = grid[row][col];
            if (traces[t]) {
                ms += (1 + row + col * 1000) * traces[t].value;
            }
        }
    }
    return ms;
}

function getShape(row: number, col: number, grid: string[][]) {
    let possibilities: {[key: string]: number} = {};
    for (const trace of Object.values(traces)) {
        let [[x1, y1], [x2, y2]] = trace.connections;
        if (isNotValid(row + x1, col + y1, grid) || isNotValid(row + x2, col + y2, grid)) {
            continue;
        }

        let n1 = grid[row + x1][col + y1];
        let n2 = grid[row + x2][col + y2];

        if (n1 === "#" || n2 === "#") {
            continue;
        }

        let t1 =
            traces[n1]?.connections.some(
                ([nx, ny]) => nx + row + x1 === row && ny + col + y1 === col,
            ) ?? false;
        let t2 =
            traces[n2]?.connections.some(
                ([nx, ny]) => nx + row + x2 === row && ny + col + y2 === col,
            ) ?? false;

        if ((n1 !== "." && !t1) || (n2 !== "." && !t2)) {
            continue;
        }

        possibilities[trace.id] = +t1 + +t2;
    }

    const keys = Object.keys(possibilities);
    if (keys.length === 1) return keys[0];

    const best = Math.max(...Object.values(possibilities));
    const top = keys.filter((k) => possibilities[k] === best);
    return best > 0 && top.length === 1 ? top[0] : undefined;
}