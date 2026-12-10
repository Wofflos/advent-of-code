import {readLines} from "#utils";

type ButtonType = "NUMBER" | "MULTIPLY" | "DIVIDE" | "REPLACE" | "OCTAL" | "DELETE";
type Button = {type: ButtonType; value?: number; replaced?: number};

export function solve(isTest: boolean = false) {
    const buttons = readLines(import.meta.filename, isTest)[0]
        .split(" ")
        .map(parseButton);

    const generatedNumbers = new Set<number>();

    for (const button of buttons) {
        for (const button2 of buttons) {
            for (const button3 of buttons) {
                let num = 0;
                num = applyButton(num, button);
                num = applyButton(num, button2);
                num = applyButton(num, button3);
                generatedNumbers.add(num);
            }
        }
    }

    return Array.from(generatedNumbers).reduce((a, b) => a + b);
}

function parseButton(btn: string): Button {
    btn = btn.replaceAll("[", "").replaceAll("]", "");
    if (btn.includes("*")) {
        return {type: "MULTIPLY", value: parseInt(btn.split("*")[1])};
    } else if (btn.includes("/")) {
        return {type: "DIVIDE", value: parseInt(btn.split("/")[1])};
    } else if (btn.includes("->")) {
        const [replaced, value] = btn.split("->").map(Number);
        return {type: "REPLACE", replaced, value};
    } else if (btn === "oct") {
        return {type: "OCTAL"};
    } else if (btn === "bksp") {
        return {type: "DELETE"};
    } else {
        return {type: "NUMBER", value: parseInt(btn)};
    }
}

function applyButton(num: number, btn: Button): number {
    switch (btn.type) {
        case "NUMBER":
            return !num ? btn.value! : num * 10 + btn.value!;
        case "MULTIPLY":
            return num * btn.value!;
        case "DIVIDE":
            return Math.floor(num / btn.value!);
        case "REPLACE":
            return parseInt(
                num.toString().replaceAll(btn.replaced!.toString(), btn.value!.toString()),
            );
        case "OCTAL":
            return parseInt(num.toString(8), 10);
        case "DELETE":
            return parseInt(num.toString().slice(0, -1)) || 0;
    }
}