const input = Deno.readTextFileSync("input.txt").trim();

const map = new Map<string, string[]>();

for (const line of input.split("\n")) {
    const [node, destinationsStr] = line.split(":");
    const destinations = destinationsStr.trim().split(" ");

    map.set(node, destinations);
    // map[node] = destinations;
}

// const visited = new Set<string>();
const queue = ["you"];
let count = 0;

while (true) {
    const curr = queue.shift();
    if (!curr) {
        break;
    }

    for (const nei of map.get(curr)!) {
        if (nei == "out") {
            count++;
        } else {
            queue.push(nei);
        }
    }
}

console.log(count);
