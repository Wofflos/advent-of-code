import { readFile } from "#utils";
import { toNumber } from "#utils/math";

interface SolutionResult {
    totalPresses: number;
    details: {
        machine: number;
        target: number[];
        presses: number;
    }[];
}

export function solve(isTest: boolean = false) {
    console.log(solve2(readFile(import.meta.filename, isTest)));
}

type Machine = {
    indicatorLights: boolean[];
    buttonWiring: number[][];
    joltageRequirements: number[];
};

function solve2(input: string): number {
    return input
        .split("\n")
        .map((line) => parseMachineFromLine(line))
        .map((item) => findMinimumJoltagePresses(item))
        .reduce((accumulator, current) => accumulator + current, 0);
}

function parseMachineFromLine(line: string): Machine {
    const indicatorLights =
        line
            .match(/\[([.#]+)\]/)?.[1]
            ?.split("")
            .map((item) => item === "#") ?? [];
    const buttonWiring = line
        .matchAll(/\(([0-9,]+)\)/g)
        .map((item) => item[1] ?? "")
        .map((item) => item.split(",").map((element) => parseInt(element, 10)))
        .toArray();
    const joltageRequirements =
        line
            .match(/\{([0-9,]+)\}/)?.[1]
            ?.split(",")
            .map((item) => parseInt(item, 10)) ?? [];

    return {
        indicatorLights,
        buttonWiring,
        joltageRequirements,
    };
}

function findMinimumButtonPresses(machine: Machine): number {
    const numberOfLights = machine.indicatorLights.length;
    const numberOfButtons = machine.buttonWiring.length;

    const matrix: number[][] = Array(numberOfLights)
        .fill(0)
        .map(() => Array(numberOfButtons).fill(0));

    for (let j = 0; j < numberOfButtons; j++) {
        const wiring = machine.buttonWiring[j];
        if (wiring === undefined) {
            continue;
        }

        for (const lightIndex of wiring) {
            if (lightIndex < numberOfLights) {
                matrix[lightIndex]![j] = 1;
            }
        }
    }

    const target = machine.indicatorLights.map((item) => (item ? 1 : 0));
    return solveMinimumHammingWeight(matrix, target, numberOfButtons, numberOfLights);
}

function solveMinimumHammingWeight(
    matrix: number[][],
    target: number[],
    numberOfColumns: number,
    numberOfRows: number,
): number {
    const M = numberOfRows;
    const N = numberOfColumns;
    const aug = matrix.map((row, i) => [...row, target[i]!]);

    let pivotRow = 0;
    const pivotColumns: number[] = [];
    const columnsWhichArePivots = new Array(N).fill(false);
    const pivotRowForColumnsMap = new Map<number, number>();

    for (let j = 0; j < N && pivotRow < M; j++) {
        let candidate = pivotRow;
        while (candidate < M && aug[candidate]![j] === 0) {
            candidate++;
        }
        if (candidate === M) {
            continue;
        }

        const temporary = aug[pivotRow]!;
        aug[pivotRow] = aug[candidate]!;
        aug[candidate] = temporary;

        for (let i = 0; i < M; i++) {
            if (i !== pivotRow && aug[i]![j] === 1) {
                for (let k = j; k <= N; k++) {
                    aug[i]![k]! ^= aug[pivotRow]![k] ?? 0;
                }
            }
        }

        pivotColumns.push(j);
        columnsWhichArePivots[j] = true;
        pivotRowForColumnsMap.set(j, pivotRow);
        pivotRow++;
    }

    for (let i = pivotRow; i < M; i++) {
        if (aug[i]![N] === 1) {
            return -1;
        }
    }

    const freeColumns: number[] = [];
    for (let j = 0; j < N; j++) {
        if (!columnsWhichArePivots[j]) {
            freeColumns.push(j);
        }
    }

    const numberOfFreeColumns = freeColumns.length;

    let minimumNumberOfPresses = Infinity;
    const totalIterations = 1 << numberOfFreeColumns;
    const solution = new Array(N).fill(0);

    for (let i = 0; i < totalIterations; i++) {
        let currentPresses = 0;

        for (let k = 0; k < numberOfFreeColumns; k++) {
            const value = (i >> k) & 1;
            const freeColumnCandidate = freeColumns[k]!;
            solution[freeColumnCandidate] = value;

            if (value) {
                currentPresses++;
            }
        }

        for (let index = pivotColumns.length - 1; index >= 0; index--) {
            const pivotColumnCandidate = pivotColumns[index]!;
            const row = pivotRowForColumnsMap.get(pivotColumnCandidate)!;
            let value = aug[row]![N]!;

            for (const freeColumnCandidate of freeColumns) {
                if (aug[row]![freeColumnCandidate] === 1) {
                    value ^= solution[freeColumnCandidate]!;
                }
            }

            solution[pivotColumnCandidate] = value;
            if (value) {
                currentPresses++;
            }
        }

        if (currentPresses < minimumNumberOfPresses) {
            minimumNumberOfPresses = currentPresses;
        }
    }

    return minimumNumberOfPresses;
}

function findMinimumJoltagePresses(machine: Machine): number {
    const numberOfCounters = machine.joltageRequirements.length;
    const numberOfButtons = machine.buttonWiring.length;

    const matrix: number[][] = Array(numberOfCounters)
        .fill(0)
        .map(() => Array(numberOfButtons).fill(0));

    const strictBounds = new Array(numberOfButtons).fill(Infinity);

    for (let j = 0; j < numberOfButtons; j++) {
        const wiring = machine.buttonWiring[j];
        if (wiring !== undefined && wiring.length > 0) {
            for (const item of wiring) {
                if (item < numberOfCounters) {
                    matrix[item]![j] = 1;
                    if (machine.joltageRequirements[item]! < strictBounds[j]!) {
                        strictBounds[j] = machine.joltageRequirements[item]!;
                    }
                }
            }
        } else {
            strictBounds[j] = 0;
        }
    }

    for (let j = 0; j < numberOfButtons; j++) {
        if (strictBounds[j] === Infinity) {
            strictBounds[j] = 0;
        }
    }

    const target = [...machine.joltageRequirements];
    return solveRestrictedSystem(matrix, target, strictBounds, numberOfButtons, numberOfCounters);
}

function solveRestrictedSystem(
    matrix: number[][],
    target: number[],
    bounds: number[],
    numberOfColumns: number,
    numberOfRows: number,
): number {
    const matrixCopy = matrix.map((row) => [...row]);
    const rhs = [...target];

    const pivotColumnIndices: number[] = [];

    let pivotRow = 0;
    const columnToPivotRow = new Map<number, number>();

    for (
        let columnIndex = 0;
        columnIndex < numberOfColumns && pivotRow < numberOfRows;
        columnIndex++
    ) {
        let rowSelection = pivotRow;
        while (
            rowSelection < numberOfRows &&
            Math.abs(matrixCopy[rowSelection]![columnIndex]!) < 1e-9
        ) {
            rowSelection++;
        }

        if (rowSelection === numberOfRows) {
            continue;
        }

        [matrixCopy[pivotRow], matrixCopy[rowSelection]] = [
            matrixCopy[rowSelection]!,
            matrixCopy[pivotRow]!,
        ];
        [rhs[pivotRow], rhs[rowSelection]] = [rhs[rowSelection]!, rhs[pivotRow]!];

        const pivotVal = matrixCopy[pivotRow]![columnIndex]!;
        for (let j = columnIndex; j < numberOfColumns; j++) {
            matrixCopy[pivotRow]![j]! /= pivotVal;
        }
        rhs[pivotRow]! /= pivotVal;

        for (let i = 0; i < numberOfRows; i++) {
            if (i !== pivotRow) {
                const factor = matrixCopy[i]![columnIndex]!;
                if (Math.abs(factor) > 1e-9) {
                    for (let j = columnIndex; j < numberOfColumns; j++) {
                        matrixCopy[i]![j]! -= factor * matrixCopy[pivotRow]![j]!;
                    }

                    rhs[i]! -= factor * rhs[pivotRow]!;
                }
            }
        }

        pivotColumnIndices.push(columnIndex);
        columnToPivotRow.set(columnIndex, pivotRow);
        pivotRow++;
    }

    const freeVariables: number[] = [];
    const isPivot = new Set(pivotColumnIndices);

    for (let j = 0; j < numberOfColumns; j++) {
        if (!isPivot.has(j)) {
            freeVariables.push(j);
        }
    }

    for (let i = pivotRow; i < numberOfRows; i++) {
        if (Math.abs(rhs[i]!) > 1e-4) {
            return 0;
        }
    }

    let minimumPresses = Infinity;
    const currentSolution = new Array(numberOfColumns).fill(0);

    const search = (freeVarListIdx: number, currentCost: number) => {
        if (currentCost >= minimumPresses) {
            return;
        }

        if (freeVarListIdx === freeVariables.length) {
            let derivedCost = currentCost;
            let possible = true;

            for (let i = pivotColumnIndices.length - 1; i >= 0; i--) {
                const pivotColumnIndex = pivotColumnIndices[i]!;
                const pivotRowIndex = columnToPivotRow.get(pivotColumnIndex)!;

                let derivedValue = rhs[pivotRowIndex]!;

                for (let j = pivotColumnIndex + 1; j < numberOfColumns; j++) {
                    if (Math.abs(matrixCopy[pivotRowIndex]![j]!) > 1e-9) {
                        derivedValue -= matrixCopy[pivotRowIndex]![j]! * currentSolution[j]!;
                    }
                }

                if (Math.abs(derivedValue - Math.round(derivedValue)) > 1e-4) {
                    possible = false;
                    break;
                }
                derivedValue = Math.round(derivedValue);

                if (derivedValue < 0) {
                    possible = false;
                    break;
                }

                if (derivedValue > bounds[pivotColumnIndex]!) {
                    possible = false;
                    break;
                }

                currentSolution[pivotColumnIndex] = derivedValue;
                derivedCost += derivedValue;
                if (derivedCost >= minimumPresses) {
                    possible = false;
                    break;
                }
            }

            if (possible) {
                minimumPresses = derivedCost;
            }

            return;
        }

        const freeVariableIndex = freeVariables[freeVarListIdx]!;
        const freeVariableBound = bounds[freeVariableIndex]!;

        for (let val = 0; val <= freeVariableBound; val++) {
            currentSolution[freeVariableIndex] = val;
            search(freeVarListIdx + 1, currentCost + val);
        }
    };

    search(0, 0);
    return minimumPresses === Infinity ? 0 : minimumPresses;
}