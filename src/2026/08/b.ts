import { readLines } from "#utils";
import { toNumber } from "#utils/math";

export function solve(isTest: boolean = false) {
    const [sd, st, lt] = readLines(import.meta.filename, isTest);
    let seed = sd.split(": ")[1];
    const start = 100000000000000 + toNumber(st.split(": ")[1]);
    const length = toNumber(lt.split(": ")[1]);

    let result = "";
    for (let i = 0; i < length; i++) {
        result += charAt(seed, start - 1 + i);
    }
    return result;
}

//seed[k-1 .. 2k-2]
function charAt(seed: string, position: number): string {
    while (position >= seed.length) {
        const charsNeeded = position - seed.length + 1;
        const k = Math.ceil((Math.sqrt(8 * charsNeeded + 1) - 1) / 2);
        const sectionStart = seed.length + (k * (k - 1)) / 2;
        const offset = position - sectionStart;
        const sourceEnd = 2 * k - 2;
        position = sourceEnd - offset;
    }
    return seed[position];
}
