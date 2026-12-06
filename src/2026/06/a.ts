import { readLines } from "#utils";


type Node = {
    id: string;
    links: Set<Node>;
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

    const [a, ...rest] = Array.from(nodes.values())
        .filter(node => node.links.size === 2)
        .map(distancesFrom);

    for (const node of nodes.values()) {
        let distance = a.get(node);
        if (distance !== undefined && rest.every(d => d.get(node) === distance)) {
            return node.id;
        }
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