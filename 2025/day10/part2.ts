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
    let result = "";

    for (let i = 0; i < mat.length; i++) {
        for (let j = 0; j < mat[i].length; j++) {
            // process.stdout.write(mat[i][j].toString().padStart(10, " "));
            result += mat[i][j].toString().padStart(8, " ");
        }
        // process.stdout.write("\n");
        result += "\n";
    }

    console.log(result);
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

    // printMatrix(tableu);
    // console.log(`basics: ${basics}`);

    console.log(`pivot at: ${enteringRow}; ${enteringCol}`);

    pivot(tableu, enteringRow, enteringCol);

    basics[enteringRow - 1] = enteringCol;
    return true;
}

type ExtraConstraint = {
    values: number[];
    equals: number;
};

function buildTableu(
    machine: Machine,
    extraConstraints: ExtraConstraint[] = [],
    priceOut: boolean = true,
): { tableu: RationalNumber[][]; basics: number[] } {
    let m = machine.joltages.length;
    const n = machine.buttons.length;

    const e = extraConstraints.length;
    const A = Array.from({ length: m + e }, (_) => {
        return new Array<number>(n).fill(0);
    });

    for (let j = 0; j < n; j++) {
        for (const indicator of machine.buttons[j]) {
            A[indicator][j] = 1;
        }
    }

    for (let i = 0; i < e; i++) {
        const constraintValues = extraConstraints[i].values;
        for (let j = 0; j < n; j++) {
            A[1 + m + i][j] = constraintValues[j];
        }
    }

    const b: number[] = [
        ...machine.joltages,
        ...extraConstraints.map((v) => v.equals),
    ];

    m = machine.joltages.length + e;

    /*

    | 1   1^T   5000^T  0  |
    | 0   A     F       b  |

    F - Artificial (fake) vars. Should end up being zeroes due to high cost.

    */

    const tableu = Array.from<unknown, RationalNumber[]>(
        { length: m + 1 },
        (_) => new Array(1 + n + m + 1).fill(new RationalNumber(0, 1)),
    );

    tableu[0][0] = new RationalNumber(1, 1);
    // Set high costs for the artificial variables.
    // INCLUDING (for some reason, idk magic) the slack vars for the extra
    // constraints (they should be zeroes).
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

    if (!priceOut) {
        return { tableu, basics };
    }

    console.log("before pricing out");
    printMatrix(tableu);

    // Pricing out the fake basis. Somehow the algorithm doesn't work without
    // that.
    for (let i = 0; i < m; i++) {
        pivot(tableu, i + 1, 1 + n + i);
    }

    console.log("after pricing out");
    printMatrix(tableu);

    return { tableu, basics };
}

function checkcSolution(
    m: number,
    n: number,
    original_tableu: RationalNumber[][],
    solution_tableu: RationalNumber[][],
    basics: number[],
) {
    const values = new Array(n).fill(0);
    for (const j of basics) {
        for (let i = 1; i < solution_tableu.length; i++) {
            if (solution_tableu[i][j].toNumber() === 1) {
                values[j - 1] =
                    solution_tableu[i][solution_tableu[0].length - 1]
                        .toNumber();
            }
        }
    }

    for (let i = 1; i < 1 + m; i++) {
        let sum = 0;
        for (let j = 1; j < 1 + n; j++) {
            sum += original_tableu[i][j].toNumber() * values[j - 1];
        }

        if (
            sum <= original_tableu[i][1 + n + m].toNumber() - 0.0001 ||
            sum >= original_tableu[i][1 + n + m].toNumber() + 0.0001
        ) {
            // if (sum !== original_tableu[i][1 + n + m].toNumber()) {
            console.log(sum);
            console.log(original_tableu[i][1 + n + m].toNumber());
            console.log("something wrong");
        } else {
            // console.log("correct");
        }
    }
}

function solveMachine(machine: Machine): number {
    const m = machine.joltages.length;
    const n = machine.buttons.length;

    let { tableu, basics } = buildTableu(machine);

    printMatrix(tableu);
    console.log(`basics: ${basics}`);

    while (true) {
        const res = simplexStep(tableu, basics);

        printMatrix(tableu);
        console.log(`basics: ${basics}`);

        if (!res) {
            const solutionValue: number = -tableu[0][tableu[0].length - 1]
                .toNumber();
            if (Number.isInteger(solutionValue)) {
                const { tableu: originalTableu } = buildTableu(
                    machine,
                    [],
                    false,
                );

                checkcSolution(m, n, originalTableu, tableu, basics);

                return solutionValue;
            }

            console.log("=====================");
            console.log("adding constraints !!!");
            console.log("=====================");

            ({ tableu, basics } = buildTableu(machine, [
                {
                    values: new Array(n).fill(0),
                    equals: Math.ceil(solutionValue),
                },
            ]));
        } else {
            for (let i = 0; i < 1 + m; i++) {
                for (let j = 0; j < 1 + n + m + 1; j++) {
                    tableu[i][j].reduce();
                }
            }
        }
    }
}

let sum = 0;
for (const [i, machine] of machines.entries()) {
    const res = solveMachine(machine);

    console.log(`${i + 1}: \t ${res}`);
    // break;

    sum += res;
}

console.log(sum);

/*

ANSWERS

16442 -- too low
(16442.07500000027)


16449 -- bruuuuuuuh to low

*/
