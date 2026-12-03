import { readLines } from "#utils";

export function solve(isTest: boolean = false) {
    const lines = readLines(import.meta.filename, isTest);
    const map = new Map<string, string[]>();

    for (const line of lines) {
        const [key, values] = line.split(":");
        map.set(
            key,
            values.split(" ").map((v) => v.trim()),
        );
    }

    let out = 0;
    let queue = ["you"];

    while (queue.length > 0) {
        const current = queue.pop()!;
        const outputs = map.get(current) || [];

        for (const output of outputs) {
            if (output === "out") {
                out += 1;
                continue;
            }
            queue.push(output);
        }
    }

    return out;
}