import {readLines} from "#utils";
import {toNumber} from "#utils/math";

type Intervals = [number, number][];

export function solve(isTest: boolean = false) {
    const preimages = readLines(import.meta.filename, isTest).map(parseLine);
    const locations = preimages.reduceRight((s, preimage) => preimage(s), [
        [2026, 2026],
    ] as Intervals);

    return locations.reduce((sum, [lo, hi]) => sum + hi - lo + 1, 0);
}

function parseLine(line: string) {
    let [exp, ifExp] = line.split("acc = ")[1].split(" if ");
    let [a, operator, b] = exp.split(" ");
    let [_, ifOperator, numberCondition] = ifExp?.split(" ") ?? [];

    let val = toNumber(a === "acc" ? b : a);
    let sign = a === "acc" || operator !== "-" ? 1 : -1;
    let offset = a === "acc" ? (operator === "-" ? -1 : 1) * val : val;

    let condition = toNumber(numberCondition);
    let [runLo, runHi] = [-Infinity, Infinity];
    let [skipLo, skipHi] = [Infinity, -Infinity];
    if (ifOperator === "<") {
        [runHi, skipLo, skipHi] = [condition - 1, condition, Infinity];
    } else if (ifOperator === ">") {
        [runLo, skipLo, skipHi] = [condition + 1, -Infinity, condition];
    }

    return (after: Intervals): Intervals => {
        const ran = after.map(([lo, hi]): [number, number] =>
            sign === 1 ? [lo - offset, hi - offset] : [offset - hi, offset - lo],
        );

        return merge([...clip(ran, runLo, runHi), ...clip(after, skipLo, skipHi)]);
    };
}

function clip(intervals: Intervals, min: number, max: number): Intervals {
    return intervals
        .map(([lo, hi]): [number, number] => [Math.max(lo, min), Math.min(hi, max)])
        .filter(([lo, hi]) => lo <= hi);
}

function merge(intervals: Intervals): Intervals {
    const sorted = intervals.toSorted((x, y) => x[0] - y[0]);
    const merged: Intervals = [];
    for (const [lo, hi] of sorted) {
        const last = merged.at(-1);
        if (last && lo <= last[1] + 1) {
            last[1] = Math.max(last[1], hi);
        } else {
            merged.push([lo, hi]);
        }
    }

    return merged;
}