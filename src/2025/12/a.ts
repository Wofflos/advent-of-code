import { readFile } from "#utils";
import { toNumber } from "#utils/math";
type Region = {
    x: number;
    y: number;
    shapes: number[];
};

type Shape = {
    pieces: number;
    shape: Array<string[]>;
};

export function solve(isTest: boolean = false) {
    const file = readFile(import.meta.filename, isTest).split("\n\n");

    const regions = file
        .pop()!
        .split("\n")
        .map((line) => {
            const [area, shapes] = line.trim().split(": ");
            const [x, y] = area.split("x").map((a) => toNumber(a));
            return {
                x,
                y,
                shapes: shapes.split(" ").map((s) => toNumber(s)),
            } as Region;
        });

    const shapes = [];
    for (const shapeStr of file) {
        let shape = {
            pieces: 0,
            shape: [] as string[][],
        };
        shapeStr
            .split("\n")
            .filter((_, i) => i > 0)
            .forEach((line) => {
                shape.shape.push(line.split(""));
                shape.pieces += line.split("").filter((c) => c === "#").length;
            });

        shapes.push(shape);
    }

    return regions
        .map((r) => {
            let area = r.x * r.y;
            let total = r.shapes.map((c) => c * 9).reduce((a, b) => a + b, 0);

            if (total <= area) {
                return 1;
            } else {
                return 0;
            }
        })
        .reduce((a, b) => a + b, 0 as number);
}