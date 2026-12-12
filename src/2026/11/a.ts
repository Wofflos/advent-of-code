import {readLines} from "#utils";
import {toNumber} from "#utils/math";

export function solve(isTest: boolean = false) {
    return readLines(import.meta.filename, isTest).reduce(parseLine, 2026);
}

function parseLine(acc: number, line: string) {
    let [exp, ifExp] = line.split("acc = ")[1].split(" if ");
    let [a, operator, b] = exp.split(" ");
    let [_, ifOperator, numberCondition] = ifExp?.split(" ") ?? [];

    if (
        !!ifOperator &&
        ((ifOperator === "<" && acc >= toNumber(numberCondition)) ||
            (ifOperator === ">" && acc <= toNumber(numberCondition)))
    ) {
        return acc;
    }

    let val = toNumber(a === "acc" ? b : a);
    if (a === "acc") {
        acc += (operator === "-" ? -1 : 1) * val;
    } else {
        acc = (operator === "-" ? -1 : 1) * acc + val;
    }

    return acc;
}