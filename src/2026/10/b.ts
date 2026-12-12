import {Heapq} from "ts-heapq";

import {readFile, isNotValid} from "#utils";

type Point = {row: number; col: number};
type State = {robots: Point[]; dist: number; estimate: number};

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
    return aStar(section, findAll(section, "@")) ?? 0;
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

function toKey(robots: Point[]): string {
    return robots
        .map((r) => `${r.row},${r.col}`)
        .sort()
        .join(";");
}

function moveAll(grid: string[][], robots: Point[], d: Point): Point[] {
    const leadersFirst = [...robots].sort(
        (a, b) => b.row * d.row + b.col * d.col - (a.row * d.row + a.col * d.col),
    );
    const occupied = new Set(robots.map((r) => `${r.row},${r.col}`));
    const moved: Point[] = [];

    for (const robot of leadersFirst) {
        const next: Point = {row: robot.row + d.row, col: robot.col + d.col};
        const blocked =
            isNotValid(next.row, next.col, grid) ||
            grid[next.row][next.col] === "#" ||
            occupied.has(`${next.row},${next.col}`);

        if (blocked) {
            moved.push(robot);
        } else {
            occupied.delete(`${robot.row},${robot.col}`);
            occupied.add(`${next.row},${next.col}`);
            moved.push(next);
        }
    }
    return moved;
}

function shelterDistances(grid: string[][]): number[][] {
    const dist: number[][] = Array.from({length: grid.length}, () =>
        Array(grid[0].length).fill(-1),
    );

    const queue = findAll(grid, "S");
    for (const shelter of queue) dist[shelter.row][shelter.col] = 0;
    let head = 0;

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

function aStar(grid: string[][], start: Point[]): number | null {
    const toShelter = shelterDistances(grid);
    const heuristic = (robots: Point[]) => Math.max(...robots.map((r) => toShelter[r.row][r.col]));

    const seen = new Set<string>();
    const states = new Heapq<State>(
        [{robots: start, dist: 0, estimate: heuristic(start)}],
        (a, b) => a.estimate < b.estimate,
    );

    while (states.length() > 0) {
        const state = states.pop();
        if (!state) break;

        if (state.robots.every((r) => grid[r.row][r.col] === "S")) {
            return state.dist;
        }

        const key = toKey(state.robots);
        if (seen.has(key)) continue;
        seen.add(key);

        for (const d of Object.values(directions)) {
            const robots = moveAll(grid, state.robots, d);
            if (seen.has(toKey(robots))) continue;
            const dist = state.dist + 1;
            states.push({robots, dist, estimate: dist + heuristic(robots)});
        }
    }
    return null;
}