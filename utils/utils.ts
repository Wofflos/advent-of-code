import { readFileSync } from "node:fs";
import { sep } from "node:path";
import { parseArgs } from "node:util";

function parseFilename(filename: string) {
    const escapedSep = sep === "\\" ? "\\\\" : "\\" + sep;
    const regex = new RegExp(
        `src${escapedSep}(?<year>[0-9]{4})${escapedSep}(?<day>[0-9]{2})${escapedSep}(?<part>[a|b]).ts`,
        "g",
    );

    const groups = regex.exec(filename)?.groups;

    if (!groups) {
        console.log("Error parsing data file");
        process.exit(0);
    }

    const { day, part, year } = groups;
    return { day, part, year };
}

export function readFile(filename: string | undefined, test: boolean = false) {
    if (!filename) {
        console.log("Error filename");
        process.exit(0);
    }

    const { day, year } = parseFilename(filename);
    return readFileSync(
        `.${sep}data${sep}${year}${sep}${day}${sep}input${test ? "-test" : ""}.txt`,
        "utf8",
    ).replaceAll("\r", "");
}

export function readLines(filename: string | undefined, test: boolean = false) {
    if (!filename) {
        console.log("Error filename");
        process.exit(0);
    }

    return readFile(filename, test).split("\n");
}

export function validateArgs() {
    const { values } = parseArgs({
        args: process.argv.slice(2),
        options: {
            day: { type: "string" },
            year: { type: "string" },
            part: { type: "string", default: "a" },
            test: { type: "boolean", default: false },
            force: { type: "boolean", default: false },
        },
        strict: false,
    });

    const day = values.day !== undefined ? Number(values.day) : new Date().getDate();

    if (isNaN(day) || day < 1 || day > 25) {
        console.log("Please provide a valid day number");
        process.exit(0);
    }

    const year = values.year !== undefined ? Number(values.year) : new Date().getFullYear();

    if (isNaN(year)) {
        console.log("Please provide a valid year");
        process.exit(0);
    }

    return {
        day,
        year,
        leftPaddedDay: day.toString().padStart(2, "0"),
        test: values.test === true,
        force: values.force === true,
        part: String(values.part),
    };
}

export function isNotValid(row: number, col: number, grid: (string | number)[][]): boolean {
    return row < 0 || row >= grid.length || col < 0 || col >= grid[0].length;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function memoize<T extends (...args: any[]) => any>(fn: T): T {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}
