import { readLines } from "#utils";

export function solve(isTest: boolean = false) {
    const lines = readLines(import.meta.filename, isTest);
    return lines.map(instructionSize).reduce((a, b) => a + b, 0);
}

function instructionSize(barCode: String) {
    let letters: string[] = barCode.split("");
    let pattern: string[] = [];
    let found = false;

    while (!found && letters.length) {
        pattern.push(letters.shift()!);
        if (isPattern(pattern, letters)) {
            found = true;
        }
    }

    return pattern.length;
}

function isPattern(ptn: string[], letters: string[]) {
    let pattern = [...ptn];
    for (let index = 0; index < letters.length; index++) {
        let letter = letters[index];
        let patternIndex = (index + pattern.length) % pattern.length;
        let patternLetter = pattern[patternIndex];
        if (letter === '?') {
            continue;
        }

        if (patternLetter === '?') {
            pattern[patternIndex] = letter;
            continue;
        }

        if (letter !== patternLetter) {
            return false;
        }
    }

    return true;
}