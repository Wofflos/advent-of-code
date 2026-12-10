import {readLines} from "#utils";
import {toNumber} from "#utils/math";

type Point = {
    id: string;
    x?: number;
    y?: number;
    xFrom?: number;
    yFrom?: number;
    from?: Point;
    betweenA?: Point;
    betweenB?: Point;
};

export function solve(isTest: boolean = false) {
    const points: Map<string, Point> = new Map();
    readLines(import.meta.filename, isTest).forEach((line) => {
        parsePoint(line, points);
    });

    const shovel = points.get("SHOVEL")!;
    calculateCoordinates(shovel);
    return `${shovel.x},${shovel.y}`;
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
        point.betweenA = getOrCreatePoint(a, points);
        point.betweenB = getOrCreatePoint(b, points);
    } else if (line.includes("from")) {
        let [rest, fromId] = line.split("from ");
        point.from = getOrCreatePoint(fromId, points);
        const [dx, dy] = rest.split(" is ")[1].split(",").map(toNumber);
        point.xFrom = dx;
        point.yFrom = dy;
    }

    calculateCoordinates(point);
}

function calculateCoordinates(point: Point) {
    if (point.x !== undefined && point.y !== undefined) {
        return;
    }

    if (point.from) {
        calculateCoordinates(point.from);
        if (point.from.x !== undefined && point.from.y !== undefined) {
            point.x = point.from.x + (point.xFrom ?? 0);
            point.y = point.from.y + (point.yFrom ?? 0);
        }
    } else if (point.betweenA && point.betweenB) {
        calculateCoordinates(point.betweenA);
        calculateCoordinates(point.betweenB);
        if (
            point.betweenA.x !== undefined &&
            point.betweenA.y !== undefined &&
            point.betweenB.x !== undefined &&
            point.betweenB.y !== undefined
        ) {
            point.x = Math.floor((point.betweenA.x + point.betweenB.x) / 2);
            point.y = Math.floor((point.betweenA.y + point.betweenB.y) / 2);
        }
    }
}

function getOrCreatePoint(id: string, points: Map<string, Point>): Point {
    if (points.has(id)) {
        return points.get(id)!;
    } else {
        const point: Point = {id};
        points.set(id, point);
        return point;
    }
}