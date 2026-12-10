import {readLines} from "#utils";
import {toNumber} from "#utils/math";

type Point = {id: string; x?: number; y?: number; positions: Position[]};

type Position = {xFrom?: number; yFrom?: number; from?: Point; betweenA?: Point; betweenB?: Point};

type Row = {coef: Map<Point, number>; rhs: [number, number]};

export function solve(isTest: boolean = false) {
    const points: Map<string, Point> = new Map();
    readLines(import.meta.filename, isTest).forEach((line) => parsePoint(line, points));

    const target = points.get("X")!;
    calculateCoordinates(points);
    return `${target.x},${target.y}`;
}

function calculateCoordinates(points: Map<string, Point>) {
    const pivots = new Map<Point, Row>();

    const addEquation = (coef: Map<Point, number>, rhs: [number, number]) => {
        const row: Row = {coef, rhs};

        for (const p of [...row.coef.keys()]) {
            const pivotRow = pivots.get(p);
            if (pivotRow && row.coef.has(p)) {
                subtract(row, pivotRow, row.coef.get(p)! / pivotRow.coef.get(p)!);
            }
        }

        let pivot: Point | undefined;
        for (const [p, c] of row.coef) {
            if (!pivot || Math.abs(c) > Math.abs(row.coef.get(pivot)!)) pivot = p;
        }
        if (!pivot) return;
        for (const other of pivots.values()) {
            const c = other.coef.get(pivot);
            if (c !== undefined) subtract(other, row, c / row.coef.get(pivot)!);
        }
        pivots.set(pivot, row);
    };

    for (const point of points.values()) {
        if (point.x !== undefined && point.y !== undefined) {
            // P = (x, y)
            addEquation(new Map([[point, 1]]), [point.x, point.y]);
        }
        for (const position of point.positions) {
            if (position.from) {
                // P - F = (dx, dy)
                addEquation(
                    new Map([
                        [point, 1],
                        [position.from, -1],
                    ]),
                    [position.xFrom ?? 0, position.yFrom ?? 0],
                );
            } else if (position.betweenA && position.betweenB) {
                // 2P - A - B = 0
                const coef = new Map<Point, number>([[point, 2]]);
                coef.set(position.betweenA, (coef.get(position.betweenA) ?? 0) - 1);
                coef.set(position.betweenB, (coef.get(position.betweenB) ?? 0) - 1);
                addEquation(coef, [0, 0]);
            }
        }
    }

    for (const [point, row] of pivots) {
        if (row.coef.size === 1) {
            const c = row.coef.get(point)!;
            point.x = Math.round(row.rhs[0] / c);
            point.y = Math.round(row.rhs[1] / c);
        }
    }
}

function subtract(row: Row, pivotRow: Row, factor: number) {
    for (const [p, c] of pivotRow.coef) {
        const next = (row.coef.get(p) ?? 0) - factor * c;
        if (Math.abs(next) < 1e-9) row.coef.delete(p);
        else row.coef.set(p, next);
    }
    row.rhs[0] -= factor * pivotRow.rhs[0];
    row.rhs[1] -= factor * pivotRow.rhs[1];
}

function parsePoint(line: string, points: Map<string, Point>) {
    const id = line.split(" ")[0];
    const point = getOrCreatePoint(id, points);
    if (line.includes("is at")) {
        const [x, y] = line.split("is at ")[1].split(",").map(toNumber);
        point.x = x;
        point.y = y;
    } else if (line.includes("is between")) {
        const [a, b] = line.split("is between ")[1].split(" and ");
        point.positions.push({
            betweenA: getOrCreatePoint(a, points),
            betweenB: getOrCreatePoint(b, points),
        });
    } else if (line.includes("from")) {
        const [rest, fromId] = line.split("from ");
        const from = getOrCreatePoint(fromId, points);
        const [dx, dy] = rest.split(" is ")[1].split(",").map(toNumber);
        point.positions.push({from, xFrom: dx, yFrom: dy});
        from.positions.push({from: point, xFrom: -dx, yFrom: -dy});
    }
    return point;
}

function getOrCreatePoint(id: string, points: Map<string, Point>): Point {
    if (points.has(id)) return points.get(id)!;
    const point: Point = {id, positions: []};
    points.set(id, point);
    return point;
}