import {Vector} from './Vector';

export class VectorSet {
    private readonly vectors: Set<string>;

    constructor(vectors: Vector[]) {
        this.vectors = new Set(vectors.map(vectorToString));
    }

    add(vector: Vector) {
        this.vectors.add(vectorToString(vector));
    }

    clear() {
        this.vectors.clear();
    }

    delete(vector: Vector) {
        this.vectors.delete(vectorToString(vector));
    }

    has(vector: Vector): boolean {
        return this.vectors.has(vectorToString(vector));
    }

    size(): number {
        return this.vectors.size;
    }
}

/**
 * Find the vectors in one array but not the other.
 * @param {Vector[]} a
 * @param {Vector[]} b
 * @return {Vector[]} the vectors only in a, then the vectors only in b
 */
export function symmetricDifference(a: Vector[], b: Vector[]): Vector[] {
    const setA = new VectorSet(a);
    const setB = new VectorSet(b);
    return [...a.filter((v) => !setB.has(v)), ...b.filter((v) => !setA.has(v))];
}

function vectorToString(v: Vector): string {
    const getHex = (i: number) => i.toString(16).padStart(2, '0');
    const float = new Float32Array([v.x, v.y, v.z]);
    const view = new DataView(float.buffer);
    return Array(view.byteLength)
        .fill(null)
        .map((_, i) => getHex(view.getUint8(i)))
        .join('');
}
