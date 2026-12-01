import { readFile } from "#utils";

type Vector = { x: number; y: number };

const directions = {
    "<": [-1, 0],
    ">": [1, 0],
    "^": [0, -1],
    "v": [0, 1],
};

export function solve(isTest: boolean = false) {
    let [map, seq] = readFile(import.meta.filename, isTest).split("\n\n");
    map = map.replaceAll("#", "##").replaceAll("O", "[]").replaceAll(".", "..").replaceAll("@", "@.");

    const grid = map.trim().split("\n").map((line) => line.split(""));

    let start: Vector | null = null;
    for (let y = 0; y < grid.length; y++) {
        const x = grid[y].indexOf("@");
        if (x !== -1) {
            start = { x, y };
            break;
        }
    }
    if (!start) return;

    const sequence = seq.trim().split("\n").flatMap((s) => s.split(""));

    const pos = { ...start };
    for (const mv of sequence) {
        const [x, y] = directions[mv as keyof typeof directions];
        const emptyPos = canMoveDirection(pos, { x, y });
        if (!emptyPos) {
            continue;
        }

        grid[pos.y][pos.x] = ".";
        pos.x += x;
        pos.y += y;
        if (grid[pos.y][pos.x] === "O") {
            grid[emptyPos.y][emptyPos.x] = "O";
        }
        grid[pos.y][pos.x] = "@";
    }


    type Box = {
        left: Vector;
        right: Vector;
    }

    function canMoveDirection(pos: Vector, dir: Vector): Vector | null {
        const newPos = { ...pos };
        const boxes:Box[] = [];
        while (true) {
            newPos.x += dir.x;
            newPos.y += dir.y;
            if (!isInside(newPos)) {
                return null;
            }

            const cell = grid[newPos.y][newPos.x];
            if (cell === "#") {
                return null;
            }

            if (cell === "[" || cell === "]") {
                    if(cell === "["){
                        const box:Box = {
                            left: { x: newPos.x, y: newPos.y },
                            right: { x: newPos.x + 1, y: newPos.y },
                        };
                        boxes.push(box);
                    }else {
                        const box: Box = {
                            left: { x: newPos.x - 1, y: newPos.y },
                            right: { x: newPos.x, y: newPos.y },
                        };
                        boxes.push(box);
                        }

                        continue;
                    }
            

            if (cell === ".") {
                return newPos;
            }

            return null;
        }
    }

    function isInside(pos: Vector): boolean {
        return pos.y >= 0 && pos.y < grid.length &&
            pos.x >= 0 && pos.x < grid[0].length;
    }

    let sum = 0;
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[0].length; x++) {
            if (grid[y][x] === "O") {
                sum += x + y * 100;
            }
        }
    }

    console.log(grid.map((row) => row.join("")).join("\n"));

    return sum;
}
