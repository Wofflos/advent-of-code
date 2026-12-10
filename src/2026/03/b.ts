import {readLines, isNotValid} from "#utils";

export function solve(isTest: boolean = false) {
    const grid: string[][] = readLines(import.meta.filename, isTest).map((l) => l.split(""));

    let count = 0;
    for (let row = 0; row < grid.length - 1; row++) {
        for (let col = 0; col < grid[0].length - 1; col++) {
            let el = grid[row][col];
            if (el !== "#") {
                continue;
            }

            for (let row2 = row; row2 < grid.length; row2++) {
                for (let col2 = col + 1; col2 < grid[0].length; col2++) {
                    if (grid[row2][col2] !== "#") {
                        continue;
                    }
                    let disRow = row2 - row;
                    let disCol = col2 - col;
                    if (
                        !isNotValid(row + disCol, col - disRow, grid) &&
                        !isNotValid(row2 + disCol, col2 - disRow, grid) &&
                        grid[row + disCol][col - disRow] === "#" &&
                        grid[row2 + disCol][col2 - disRow] === "#"
                    ) {
                        count++;
                    }
                }
            }
        }
    }

    return count;
}