import {readFile, isNotValid} from "#utils";

type Point = {row: number; col: number};

const directions = {
    R: {row: 0, col: 1},
    L: {row: 0, col: -1},
    D: {row: 1, col: 0},
    U: {row: -1, col: 0},
} as const satisfies Record<string, Point>;

export function solve(isTest: boolean = false) {
    const sections = readFile(import.meta.filename, isTest)
        .split("\n\n")
        .map((s) => s.split("\n").map((l) => l.trim().split("")));

    let instructions = 1;
    for (const section of sections) {
        instructions *= getFewestInstructionsSection(section);
    }

    return instructions;
}

function getFewestInstructionsSection(section: string[][]): number {
    const robots = findAll(section, "@");
    const shelters = findAll(section, "S");
    const distances = robots.map((robot) => {
        const dist = bfs(section, robot);
        return shelters.map((shelter) => dist[shelter.row][shelter.col]);
    });

    return minAssignmentCost(distances);
}

function findAll(section: string[][], char: string): Point[] {
    const points: Point[] = [];

    for (let row = 0; row < section.length; row++) {
        for (let col = 0; col < section[0].length; col++) {
            if (section[row][col] === char) {
                points.push({row, col});
            }
        }
    }
    return points;
}

function minAssignmentCost(distances: number[][]): number {
    const shelterCount = distances[0]?.length ?? 0;
    let best = new Map<number, number>([[0, 0]]);

    for (const row of distances) {
        const next = new Map<number, number>();
        for (const [mask, cost] of best) {
            for (let s = 0; s < shelterCount; s++) {
                if (mask & (1 << s) || row[s] === -1) continue;
                const newMask = mask | (1 << s);
                const newCost = cost + row[s];
                if (newCost < (next.get(newMask) ?? Infinity)) next.set(newMask, newCost);
            }
        }
        best = next;
    }

    return Math.min(...best.values());
}

function bfs(grid: string[][], start: Point): number[][] {
    const dist: number[][] = Array.from({length: grid.length}, () =>
        Array(grid[0].length).fill(-1),
    );

    const queue: Point[] = [start];
    let head = 0;
    dist[start.row][start.col] = 0;

    while (head < queue.length) {
        const cur = queue[head++];

        for (const d of Object.values(directions)) {
            const next: Point = {row: cur.row + d.row, col: cur.col + d.col};
            if (isNotValid(next.row, next.col, grid)) continue;
            if (grid[next.row][next.col] === "#" || dist[next.row][next.col] !== -1) continue;
            dist[next.row][next.col] = dist[cur.row][cur.col] + 1;
            queue.push(next);
        }
    }
    return dist;
}