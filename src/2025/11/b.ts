import { memoize, readLines } from "#utils";

export function solve(isTest: boolean = false) {
    const lines = readLines(import.meta.filename, isTest);
    const map = new Map<string, string[]>();

    for (const line of lines) {
        const [key, values] = line.split(": ");
        map.set(
            key,
            values
                .split(" ")
                .map((v) => v.trim())
                .filter(Boolean),
        );
    }

    let count = memoize(countImpl);

    function countImpl(src: string, dst: string): number {
        if (src === dst) {
            return 1;
        }

        let out = 0;
        const outputs = map.get(src) || [];
        for (const output of outputs) {
            out += count(output, dst);
        }
        return out;
    }

    return (
        count("svr", "dac") * count("dac", "fft") * count("fft", "out") +
        count("svr", "fft") * count("fft", "dac") * count("dac", "out")
    );
}