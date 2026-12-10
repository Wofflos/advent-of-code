import {readLines} from "#utils";
import {toNumber} from "#utils/math";

export function solve(isTest: boolean = false) {
    const [sd, st, lt] = readLines(import.meta.filename, isTest);
    let seed = sd.split(": ")[1];
    const start = toNumber(st.split(": ")[1]);
    const length = toNumber(lt.split(": ")[1]);
    const lengthNeeded = start + length;

    let step = 1;
    while (seed.length < lengthNeeded) {
        seed = extendSeed(seed, step);
        step++;
    }

    return seed.slice(start - 1, lengthNeeded - 1);
}

function extendSeed(seed: string, step: number): string {
    let section = seed
        .slice(step - 1, step - 1 + step)
        .split("")
        .reverse()
        .join("");
    return seed + section;
}