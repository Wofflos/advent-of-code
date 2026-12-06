import { readLines } from "#utils";


type Node = {
    id: string;
    links: Set<Node>;
    x?: number;
    y?: number;
}


export function solve(isTest: boolean = false) {
    const nodes = new Map<string, Node>();
    for (const line of readLines(import.meta.filename, isTest)) {
        const [id, links] = line.split("-");
        const node = nodes.get(id) ?? { id, links: new Set() };
        nodes.set(id, node);

        for (const linkId of links.split(",")) {
            const linkNode = nodes.get(linkId) ?? { id: linkId, links: new Set() };
            nodes.set(linkId, linkNode);
            node.links.add(linkNode);
            linkNode.links.add(node);
        }
    }

    gridCoordinates(nodes);
    const at = (id: string) => nodes.get(id)!;

    const [light1, light2, light3, target] = ["1", "2", "3", "2026"].map(at);
    const real1 = { x: 47, y: 30 };
    const real2 = { x: 29, y: 59 };
    const real3 = { x: 56, y: 35 };

    const offset = (n: Node) => ({ x: n.x! - light1.x!, y: n.y! - light1.y! });
    const offset2 = offset(light2);
    const offset3 = offset(light3);
    const offsetT = offset(target);

    for (const swap of [false, true]) {
        for (const signX of [1, -1]) {
            for (const signY of [1, -1]) {
                const place = (o: { x: number; y: number }) => {
                    const [a, b] = swap ? [o.y, o.x] : [o.x, o.y];
                    return { x: real1.x + signX * a, y: real1.y + signY * b };
                };

                const p2 = place(offset2);
                const p3 = place(offset3);
                if (p2.x === real2.x && p2.y === real2.y && p3.x === real3.x && p3.y === real3.y) {
                    const p = place(offsetT);
                    return `${p.x},${p.y}`;
                }
            }
        }
    }
}

function gridCoordinates(nodes: Map<string, Node>) {
    const corners = Array.from(nodes.values()).filter(n => n.links.size === 2);
    const [A, ...rest] = corners;
    const dA = distancesFrom(A);

    rest.sort((p, q) => dA.get(p)! - dA.get(q)!);
    const [B] = rest;
    const dB = distancesFrom(B);
    const W = dA.get(B)!;

    for (const node of nodes.values()) {
        const a = dA.get(node)!;
        const b = dB.get(node)!;
        node.x = (a - b + W) / 2;
        node.y = (a + b - W) / 2;
    }
}

function distancesFrom(start: Node): Map<Node, number> {
    const dist = new Map<Node, number>([[start, 0]]);
    const queue: Node[] = [start];

    for (let i = 0; i < queue.length; i++) {
        const node = queue[i];
        const d = dist.get(node)!;
        for (const neighbor of node.links) {
            if (!dist.has(neighbor)) {
                dist.set(neighbor, d + 1);
                queue.push(neighbor);
            }
        }
    }
    return dist;
}