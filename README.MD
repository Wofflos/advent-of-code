# 🎄 Advent of Code

Requires Node.js >= 22.18 (runs TypeScript natively, no build step). Install dependencies with `pnpm install`.

> Use `pnpm run <task>`: `pnpm setup` is a built-in pnpm command. With npm, pass flags after `--` (`npm run solve -- --day=1`).

## Setup

Set up files for a specific day:

```bash
pnpm run setup [--day=DD] [--year=YYYY]
```

-   `--day=DD`: Day of the month (1, 2, 3...).
-   `--year=YYYY`: Year (2021, 2022, 2023...).

Both parameters are optional. If not provided, the current date will be used.
This command creates source files (`a.ts` and `b.ts`) and data files (`input.txt` and `input-test.txt`).

## Copy Solution

Copy content from `a.ts` to `b.ts`:

```bash
pnpm run copy [--day=DD] [--year=YYYY]
```

-   `--day`: Day of the month (1, 2, 3...).
-   `--year`: Year (2021, 2022, 2023...).

Both parameters are optional. If not provided, the current date will be used.

## Solve

To solve a specific day's puzzle:

```bash
pnpm run solve [--day=DD] [--year=YYYY] [--part=a|b] [--test]
```

-   `--day`: Day of the month (1, 2, 3...).
-   `--year`: Year (2021, 2022, 2023...).
-   `--part`: a|b (source file)

Parameters are optional. If not provided, the current date will be used and `a.ts`.

Flags:

-   `--test`: Use `input-test.txt` as the input data file (or `pnpm run test`).

## Typecheck

```bash
pnpm run typecheck
```

#🎄✨
