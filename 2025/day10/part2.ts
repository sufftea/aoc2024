import RationalNumber from "npm:rational-number";
import process from "node:process";

const input = await Deno.readTextFile("test.txt");

type Machine = {
    joltages: number[];
    buttons: number[][];
};

const machines = input.trim().split("\n").map((machineStr) => {
    const data = machineStr.split(" ");

    const buttonsStr = data.slice(1, -1);
    const joltagesStr = data[data.length - 1];

    const joltages = joltagesStr.substring(1, joltagesStr.length - 1).split(",")
        .map((e) => Number(e));

    const buttons: number[][] = [];
    for (const buttonStr of buttonsStr) {
        const indicators = buttonStr.matchAll(/\d+/g).map((e) =>
            Number.parseInt(e[0])
        ).toArray();

        buttons.push(indicators);
    }

    return {
        joltages,
        buttons,
    };
});

function printMatrix(mat: RationalNumber[][]) {
    for (let i = 0; i < mat.length; i++) {
        for (let j = 0; j < mat[i].length; j++) {
            process.stdout.write(mat[i][j].toString().padStart(10, " "));
        }
        process.stdout.write("\n");
    }
}

function pivot(
    tableu: RationalNumber[][],
    enteringRow: number,
    enteringCol: number,
) {
    const m = tableu.length;
    const n = tableu[0].length;

    const reciprocal = tableu[enteringRow][enteringCol].getInversion();
    for (let j = 0; j < n; j++) {
        tableu[enteringRow][j].multiplyTo(reciprocal);
    }

    for (let i = 0; i < m; i++) {
        if (i === enteringRow) {
            continue;
        }

        const d = tableu[i][enteringCol].getNegation();
        for (let j = 0; j < n; j++) {
            tableu[i][j] = tableu[i][j].add(d.multiply(tableu[enteringRow][j]));
        }
    }
}

function simplexStep(tableu: RationalNumber[][], basics: number[]): boolean {
    const m = tableu.length;
    const n = tableu[0].length;

    let enteringCol: number | null = null;
    let minValue = 0;
    for (let j = 1; j < n - 1; j++) {
        if (basics.find((v) => j === v)) {
            continue;
        }

        if (tableu[0][j].toNumber() < minValue) {
            enteringCol = j;
            minValue = tableu[0][j].toNumber();
        }
    }

    if (enteringCol === null) {
        return false;
    }

    let enteringRow = 1;
    let minScore = Infinity;
    for (let i = 1; i < m; i++) {
        const enteringVar = tableu[i][enteringCol];
        if (enteringVar.toNumber() <= 0) {
            continue;
        }
        // const score = tableu[i][n - 1] / enteringVar;
        const score = tableu[i][n - 1].divide(enteringVar);
        if (score.toNumber() <= minScore) {
            minScore = score.toNumber();
            enteringRow = i;
        }
    }

    printMatrix(tableu);
    console.log(`basics: ${basics}`);
    console.log(`pivot at: ${enteringRow}; ${enteringCol}`);

    pivot(tableu, enteringRow, enteringCol);

    basics[enteringRow - 1] = enteringCol;
    return true;
}

function solveMachine(machine: Machine): number {
    const m = machine.joltages.length;
    const n = machine.buttons.length;

    const A = Array.from({ length: m }, (_) => {
        return new Array<number>(n).fill(0);
    });

    for (let j = 0; j < n; j++) {
        for (const indicator of machine.buttons[j]) {
            A[indicator][j] = 1;
        }
    }

    const b = machine.joltages;

    /*

    BUILDING THE TABLEU

    | 1   1^T 999^T     0  |
    | 0   A     F       b  |

    F - Artificial (fake) vars. Should end up being zeroes due to high cost.

    */

    const tableu = Array.from<unknown, RationalNumber[]>(
        { length: m + 1 },
        (_) => new Array(1 + n + m + 1).fill(new RationalNumber(0, 1)),
    );

    tableu[0][0] = new RationalNumber(1, 1);
    // artificial variable coefficients
    for (let j = 1 + n; j < 1 + n + m; j++) {
        tableu[0][j] = new RationalNumber(5000, 1);
    }
    // x coefficients
    for (let j = 1; j < 1 + n; j++) {
        tableu[0][j] = new RationalNumber(1, 1);
    }
    // b
    for (let i = 1; i < m + 1; i++) {
        tableu[i][1 + n + m] = new RationalNumber(b[i - 1], 1);
    }

    // A
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            tableu[i + 1][j + 1] = new RationalNumber(A[i][j], 1);
        }
    }

    // I
    for (let i = 0; i < m; i++) {
        tableu[i + 1][1 + n + i] = new RationalNumber(1, 1);
    }

    // Indices of the columns corresponding to the i-th unit vector in the basis.
    const basics = Array.from(new Array(m).keys(), (i) => 1 + n + i);

    // printMatrix(tableu);

    for (let i = 0; i < m; i++) {
        pivot(tableu, i + 1, 1 + n + i);
    }

    for (let i = 0; i < 12; i++) {
        const res = simplexStep(tableu, basics);
        if (!res) break;

        for (let i = 0; i < 1 + m; i++) {
            for (let j = 0; j < 1 + n + m + 1; j++) {
                tableu[i][j].reduce();
            }
        }
    }

    // printMatrix(tableu);
    // console.log(`basics: ${basics}`);

    const res = -tableu[0][1 + n + m].toNumber();
    return res;
}

let sum = 0;
for (const [i, machine] of machines.entries()) {
    const res = solveMachine(machine);


    console.log(`${i + 1}: \t ${res}`);
    break;

    sum += res;
}

console.log(sum);

/*

ANSWERS

16442 -- too low
(16442.07500000027)

*/
