import { readLines } from "#utils";
import { toNumber } from "#utils/math";

export function solve(isTest: boolean = false) {
    const lines = readLines(import.meta.filename, isTest);
    const map = new Map<number, number>();

    for (const line of lines) {
        const num = toNumber(line);
        map.has(num) ? map.set(num, map.get(num)! + 1) : map.set(num, 1);
    }

    const ordered = map
        .entries()
        .toArray()
        .toSorted((a, b) => b[1] - a[1]);
    return ordered[0][0] * ordered[1][0] * ordered[2][0];
}