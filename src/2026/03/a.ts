import {readLines} from "#utils";

export function solve(isTest: boolean = false) {
    const grid: string[][] = readLines(import.meta.filename, isTest).map((l) => l.split(""));

    let count = 0;
    for (let row = 0; row < grid.length - 1; row++) {
        for (let col = 0; col < grid[0].length - 1; col++) {
            let el = grid[row][col];
            if (el !== "#") {
                continue;
            }

            for (let col2 = col + 1; col2 < grid[0].length; col2++) {
                if (grid[row][col2] !== "#") {
                    continue;
                }
                let dis = col2 - col;
                let newRow = row + dis;
                if (
                    newRow < grid.length &&
                    grid[newRow][col] === "#" &&
                    grid[newRow][col2] === "#"
                ) {
                    count++;
                }
            }
        }
    }

    return count;
}