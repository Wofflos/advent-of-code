import { readLines } from "#utils";

export function solve(isTest: boolean = false) {
    const program = readLines(import.meta.filename, isTest)[0].split("");
    const pattern = ["r", "o", "y", "g", "b", "v"];

    let sum = 0;
    let lastPos = 0;
    while (program.length) {
        let index = 0;
        let found = false;
        while (!found && program.length) {
            let i = program.indexOf(pattern[index]);
            if (i !== -1) {
                found = true;
                program.splice(i, 1);
            } else {
                index--;
                if (index < 0) {
                    index = 5;
                }
            }
        }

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