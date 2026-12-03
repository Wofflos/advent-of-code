import { readLines } from "#utils";
import { toNumber } from "#utils/math";
type Machine = {
    target: number;
    buttons: number[];
    joltage: number[];
};

export function solve(isTest: boolean = false) {
    const machines = readLines(import.meta.filename, isTest).map((l) => {
        const components = l.split(" ");

        const target = components
            .shift()!
            .replace("[", "")
            .replace("]", "")
            .split("")
            .map((n) => {
                if (n === ".") {
                    return "0";
                } else {
                    return "1";
                }
            })
            .reverse()
            .reduce((a, b) => a + b, "");

        const joltage = components
            .pop()!
            .replace("{", "")
            .replace("}", "")
            .split(",")
            .map(toNumber);

        const buttons = components.map((b) => {
            let num = new Array<number>(target.length).fill(0);
            b.replace("(", "")
                .replace(")", "")
                .split(",")
                .map(toNumber)
                .forEach((v) => {
                    num[v] = 1;
                });
            return parseInt(num.reverse().join(""), 2);
        });

        return {
            target: parseInt(target || "0", 2),
            joltage,
            buttons,
        };
    });

    // console.log(machines.map((m) => m.buttons.map((b) => b.toString(2)).join(",")));
    console.log(machines.map((m) => m.buttons));
    console.log(machines.map((m) => m.target.toString(2)).join("\n"));

    let presses = 0;
    for (const machine of machines) {
        console.log(
            "Target:",
            machine.target.toString(2),
            "Buttons:",
            machine.buttons.map((b) => b.toString(2)),
        );
        let result = minXorCombination(machine.target, machine.buttons);
        if (!result) {
            console.log("✗ Impossible");
            continue;
        }

        presses += result.count;
        console.log(`✓ Minimum presses: ${result.count}`);
        console.log(`  Button indices: [${result.indices.join(", ")}]`);
    }

    return presses;
}

function minXorCombination(
    target: number,
    buttons: number[],
): { count: number; indices: number[] } | null {
    if (target === 0) return { count: 0, indices: [] };

    const n = buttons.length;

    // Try all combinations up to a reasonable size
    // Since we want minimum, try sizes 1, 2, 3, etc.
    for (let size = 1; size <= n; size++) {
        const result = findCombinationOfSize(target, buttons, size);
        if (result) return result;
    }

    return null;
}

function findCombinationOfSize(
    target: number,
    buttons: number[],
    size: number,
): { count: number; indices: number[] } | null {
    const n = buttons.length;

    function backtrack(start: number, current: number, indices: number[]): number[] | null {
        if (indices.length === size) {
            return current === target ? indices : null;
        }

        for (let i = start; i < n; i++) {
            const result = backtrack(i + 1, current ^ buttons[i], [...indices, i]);
            if (result) return result;
        }

        return null;
    }

    const indices = backtrack(0, 0, []);
    return indices ? { count: indices.length, indices } : null;
}