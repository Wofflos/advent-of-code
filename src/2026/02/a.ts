import { readLines } from "#utils";

export function solve(isTest: boolean = false) {
    const program = readLines(import.meta.filename, isTest)[0].split("");
    const pattern = ["r", "o", "y", "g", "b", "v"];

    let sum = 0;
    let lastPos = 0;
    for (let i = 0; i < program.length; i++) {
        let index = pattern.indexOf(program[i]);
        let mov = index - lastPos;
        if (mov <= 0) {
            sum += 6 + mov;
        } else {
            sum += mov;
        }
        lastPos = index;
    }


    return sum;
}