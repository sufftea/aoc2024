const input = Deno.readTextFileSync("test2.txt").trim();

const map = new Map<string, string[]>();

for (const line of input.split("\n")) {
    const [node, destinationsStr] = line.split(":");
    const destinations = destinationsStr.trim().split(" ");

    map.set(node, destinations);
    // map[node] = destinations;
}

type QueueNode = {
    name: string;
    history: Set<string>;
};

type VisitedNode = {

};

// const visited = new Set<string>();
const queue = [{ name: "svr", history: new Set<string>() }];
// node : number of paths that lead to it

const visited = new Map<string, VisitedNode>();

let count = 0;

const goal = new Set(["fft", "dac"]);

while (queue.length > 0) {
    const curr = queue.shift();
    if (!curr) {
        continue;
    }

    if (curr.name === "out") {
        if (curr.history.isSupersetOf(goal)) {
            count++;
        }
        continue;
    }


    // if (curr.history.has(curr.name)) {
    //     console.log("loop");
    //     continue;
    // }

    if (curr.name === "fft" || curr.name === "dac") {
        curr.history.add(curr.name);
    }



    const prevVisit = visited.get(curr.name);
    if (prevVisit) {
        
        if (curr.history.size === 0) {
            prev
        }

        continue;
    }

    // console.log(curr.name);
    for (const nei of map.get(curr.name) ?? []) {
        if (curr.history.has(nei)) {
            console.log("loop");
            continue;
        }
        queue.push({ name: nei, history: new Set(curr.history.values()) });
    }
}

console.log(count);
