import { readLines } from "#utils";
import { toNumber } from "#utils/math";

const Type = {
    HIGH_CARD: 0, //all different
    ONE_PAIR: 1,
    TWO_PAIR: 2,
    THREE: 3, //three same and two different
    FULL: 4, //three same and two same
    FOUR: 5, //four same
    FIVE: 6, //all same
};

const cards = ["J", "2", "3", "4", "5", "6", "7", "8", "9", "T", "Q", "K", "A"];

export function solve(isTest: boolean = false) {
    const lines = readLines(import.meta.filename, isTest);
    const hands = lines.map((line) => {
        const [hand, bid] = line.split(" ");
        const play = {
            hand: hand.split("").map((card) => cards.indexOf(card)),
            bid: toNumber(bid),
            type: Type.HIGH_CARD,
            strHand: hand,
        };

        play.type = getTypeOfHand(play.hand);
        return play;
    });

    hands.sort((a, b) => {
        if (a.type === b.type) {
            for (let i = 0; i < 5; i++) {
                if (a.hand[i] === b.hand[i]) {
                    continue;
                }
                return a.hand[i] - b.hand[i];
            }
        }

        return a.type - b.type;
    });

    let totalWinnings = 0;

    hands.forEach((hand, index) => {
        totalWinnings += hand.bid * (index + 1);
    });

    return totalWinnings;
}

function getTypeOfHand(hand: number[]) {
    const counts = hand.reduce((acc, card) => {
        acc[card]++;
        return acc;
    }, Array(13).fill(0));

    const jCount = counts.shift();

    counts.sort((a, b) => b - a);

    switch (counts[0] + jCount) {
        case 5:
            return Type.FIVE;
        case 4:
            return Type.FOUR;
        case 3:
            return counts[1] === 2 ? Type.FULL : Type.THREE;
        case 2:
            return counts[1] === 2 ? Type.TWO_PAIR : Type.ONE_PAIR;
        default:
            return Type.HIGH_CARD;
    }
}
