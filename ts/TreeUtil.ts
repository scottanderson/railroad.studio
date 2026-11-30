import {Industry, Railroad, Sandhouse, Spline, SplineTrack, Switch, Turntable, Watertower} from './Railroad';
import {Vector, vectorSum} from './Vector';
import {VectorSet, symmetricDifference} from './VectorSet';
import {cubicBezier3, hermiteToBezier} from './util-bezier';
import {Studio} from './Studio';
import {UndoCommand} from './UndoHistory';
import {asyncFilter} from './util-async';
import {clamp} from './math';
import {getIndustryName} from './industries';
import {handleError} from './index';
import {rotateVector} from './RotationMatrix';

type Callback<T> = (value: T) => unknown;

type OnTreesChangedCallback = (before: number, after: number, trees: Vector[], dryrun?: boolean) => Promise<unknown>;

export type Point = {
    x: number;
    y: number;
};

export class TreeUtil {
    private readonly railroad: Railroad;
    private trees?: Vector[];
    private treePromises: [Callback<Vector[]>, Callback<unknown>][] = [];
    private readonly onTreesChanged;
    private readonly patchTrees;
    private readonly recordEdit;
    private readonly setTitle;

    /**
     * @param {Studio} studio
     * @param {OnTreesChangedCallback} onTreesChanged shows the result of a tree tool
     * @param {Function} patchTrees redraws the given trees on the map, after undo or redo
     */
    constructor(studio: Studio, onTreesChanged: OnTreesChangedCallback, patchTrees: (trees: Vector[]) => void) {
        this.railroad = studio.railroad;
        this.onTreesChanged = onTreesChanged;
        this.patchTrees = patchTrees;
        this.recordEdit = (command: UndoCommand) => studio.recordEdit(command);
        this.setTitle = (title: string) => studio.setTitle(title);
    }

    /**
     * Replace the cut trees, and record the change for undo.
     * @param {string} label describes the change in the undo history
     * @param {Vector[]} after the cut trees
     */
    private setCutTrees(label: string, after: Vector[]) {
        const before = this.railroad.removedVegetationAssets;
        const changed = symmetricDifference(before, after);
        if (changed.length === 0) return;
        this.railroad.removedVegetationAssets = after;
        const set = (trees: Vector[]) => {
            this.railroad.removedVegetationAssets = trees;
            this.patchTrees(changed);
        };
        this.recordEdit({label, redo: () => set(after), undo: () => set(before)});
    }

    private fetchTrees() {
        // Tree list created by Aikawa#2539 and Sharidan#4609
        const url = 'AllTrees.dat';
        fetch(url)
            .then((response) => {
                if (!response.ok) {
                    console.log(response);
                    throw new Error(`Fetch failed: ${url} ${response.status} ${response.statusText}`);
                }
                return response.arrayBuffer();
            })
            .then(parseTrees)
            .then((trees) => {
                this.trees = trees;
                this.treePromises.forEach((resolve) => resolve[0](trees.slice()));
                this.treePromises = [];
            })
            .catch((error) => {
                this.treePromises.forEach((resolve) => resolve[1](error));
                this.treePromises = [];
                handleError(error);
            });
    }

    allTrees(): Promise<Vector[]> {
        if (!this.trees) {
            this.trees = [];
            this.fetchTrees();
        }
        if (this.trees && this.trees.length > 0) {
            return Promise.resolve(this.trees.slice());
        } else {
            return new Promise((resolve, reject) => {
                this.treePromises.push([resolve, reject]);
            });
        }
    }

    async cutAll() {
        const trees = await this.allTrees();
        const before = this.railroad.removedVegetationAssets.length;
        const cutSet = new VectorSet(this.railroad.removedVegetationAssets);
        const uncut = trees.filter((tree) => !cutSet.has(tree)).length;
        this.setCutTrees(`Cut all ${uncut} remaining trees`, trees);
        return this.onTreesChanged(before, trees.length, trees);
    }

    async plantAll() {
        const before = this.railroad.removedVegetationAssets.length;
        if (before === 0) return;
        const treesBefore = this.railroad.removedVegetationAssets;
        this.setCutTrees(`Replanted all ${before} cut trees`, []);
        return this.onTreesChanged(before, 0, treesBefore);
    }

    async smartCut(renderFunc?: (trees: Vector[]) => void, dryrun = false) {
        const cutSet = new VectorSet(this.railroad.removedVegetationAssets);
        const before = cutSet.size();
        const predicate = (tree: Vector) => !cutSet.has(tree) && !this.treeFilter(tree);
        const updateFunc = (r: number, t: number): void => {
            const pct = 100 * (1 - (r / t));
            this.setTitle(`${dryrun ? 'Surveying' : 'Cutting'} trees ${pct.toFixed(1)}%...`);
        };
        const allTrees = await this.allTrees();
        const filtered = await asyncFilter(allTrees, predicate, undefined, updateFunc, renderFunc);
        // Undo or redo may have changed the cut trees while filtering
        const current = new VectorSet(this.railroad.removedVegetationAssets);
        const smartCut = filtered.filter((tree) => !current.has(tree));
        const result = this.railroad.removedVegetationAssets.concat(smartCut);
        const after = result.length;
        if (!dryrun) this.setCutTrees(`Smart cut ${smartCut.length} trees`, result);
        return this.onTreesChanged(before, after, smartCut, dryrun);
    }

    async smartPlant(dryrun = false) {
        const before = this.railroad.removedVegetationAssets.length;
        const updateFunc = (r: number, t: number): void => {
            const pct = 100 * (1 - (r / t));
            this.setTitle(`Planting trees ${pct.toFixed(1)}%...`);
        };
        const checked = this.railroad.removedVegetationAssets;
        const result = await asyncFilter(
            checked,
            (tree) => !this.treeFilter(tree),
            undefined,
            updateFunc,
        );
        // Undo or redo may have changed the cut trees while filtering. Only trees cut since then are checked again.
        const keep = new VectorSet(result);
        const checkedSet = new VectorSet(checked);
        const modified = this.railroad.removedVegetationAssets.filter((v) =>
            !keep.has(v) && (checkedSet.has(v) || this.treeFilter(v)));
        const replant = new VectorSet(modified);
        const remaining = this.railroad.removedVegetationAssets.filter((v) => !replant.has(v));
        const after = remaining.length;
        if (!dryrun) this.setCutTrees(`Smart replanted ${modified.length} trees`, remaining);
        return this.onTreesChanged(before, after, modified, dryrun);
    }

    treeFilter(tree: Vector) {
        return !spawnFilter(tree) && undefined === (
            this.railroad.industries.find((i) => industryFilter(i, tree)) ??
            this.railroad.sandhouses.find((s) => sandhouseFilter(s, tree)) ??
            this.railroad.splines.find((s) => splineFilter(s, tree)) ??
            this.railroad.splineTracks.find((s) => splineTrackFilter(s, tree)) ??
            this.railroad.switches.find((s) => switchFilter(s, tree)) ??
            this.railroad.turntables.find((t) => turntableFilter(t, tree)) ??
            this.railroad.watertowers.find((w) => watertowerFilter(w, tree)));
    }
}

function parseTrees(buffer: ArrayBuffer) {
    const vectors: Vector[] = [];
    const length = new Uint32Array(buffer, 0, 1)[0];
    if (buffer.byteLength !== 4 + 12 * length) {
        throw new Error(`byteLength=${buffer.byteLength}, length=${length}`);
    }
    const floats = new Float32Array(buffer, 4, length * 3);
    for (let pos = 0; pos < 3 * length; pos += 3) {
        vectors.push({
            x: floats[pos + 0],
            y: floats[pos + 1],
            z: floats[pos + 2],
        });
    }
    return vectors;
}

function dist2(v: Point, w: Point) {
    const dx = v.x - w.x;
    const dy = v.y - w.y;
    return dx * dx + dy * dy;
}

function distToSegment2(p: Point, v: Point, w: Point) {
    const l2 = dist2(v, w);
    if (l2 === 0) return dist2(p, v);
    const t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    const n = clamp(t, 0, 1);
    const x = v.x + n * (w.x - v.x);
    const y = v.y + n * (w.y - v.y);
    return dist2(p, {x: x, y: y});
}

function pillFilter(tree: Vector, p0: Vector, p1: Point, limit: number): boolean {
    return distToSegment2(tree, p0, p1) < limit ** 2;
}

export function radiusFilter(obstacle: Point, tree: Point, radius: number): boolean {
    return dist2(obstacle, tree) <= radius * radius;
}

function rectFilter(x0: number, x1: number, y0: number, y1: number, tree: Point) {
    return tree.x >= x0 && tree.x <= x1 && tree.y >= y0 && tree.y <= y1;
}

function industryFilter(industry: Industry, tree: Vector): boolean {
    const name = getIndustryName(industry);
    if (!name) return false;
    switch (name) {
        case 'LogCamp':
            return radiusFilter(industry.location, tree, 45_00); // 45m
        case 'Sawmill':
            return radiusFilter(industry.location, tree, 60_00); // 60m
        case 'smelter':
            return radiusFilter(industry.location, tree, 40_00); // 40m
        case 'IronWorks':
            return radiusFilter(industry.location, tree, 40_00); // 40m
        case 'oilfield':
            return radiusFilter(industry.location, tree, 100_00); // 100m
        case 'Refinery':
            return radiusFilter(industry.location, tree, 45_00); // 45m
        case 'Coalmine':
            return radiusFilter(industry.location, tree, 40_00); // 40m
        case 'IronOreMine':
            return radiusFilter(industry.location, tree, 30_00); // 30m
        case 'freightdepot':
            return radiusFilter(industry.location, tree, 35_00); // 35m
        case 'firewooddepot':
            return radiusFilter(industry.location, tree, 15_00); // 15m
        case 'WaterWell':
            return radiusFilter(industry.location, tree, 10_00); // 10m
        case 'Sandhouse':
            return radiusFilter(industry.location, tree, 10_00); // 10m
        case 'WheatFarm':
            return radiusFilter(industry.location, tree, 42_00); // 42m
        case 'MeatPackingPlant':
            return radiusFilter(industry.location, tree, 37_00); // 37m
        case 'CattleFarm':
            return radiusFilter(industry.location, tree, 46_00); // 46m
        case 'GoldMine':
            return radiusFilter(industry.location, tree, 31_00); // 31m
        case 'StampMill':
            return radiusFilter(industry.location, tree, 24_00); // 24m
        case 'GoldSmelter':
            return radiusFilter(industry.location, tree, 29_00); // 29m
        case 'RailExpressAgency':
            return radiusFilter(industry.location, tree, 17_00); // 17m
        case 'Woodrick':
            return radiusFilter(industry.location, tree, 5_00); // 5m
        case 'enginehouse_alpine':
        case 'enginehouse_aspen':
        case 'enginehouse_barn':
        case 'enginehouse_princess':
        {
            const p0local = {x: 500, y: 0, z: 0};
            const p1local = {x: 1500, y: 0, z: 0};
            const p0 = vectorSum(industry.location, rotateVector(p0local, industry.rotation));
            const p1 = vectorSum(industry.location, rotateVector(p1local, industry.rotation));
            return pillFilter(tree, p0, p1, 10_00);
        }
        case 'CoalTower':
            return radiusFilter(industry.location, tree, 15_00); // 15m
        case 'telegraphoffice':
        case 'watertower_1870_style1':
        case 'watertower_1870_style2':
        case 'watertower_1870_style3':
        case 'watertower_1870_style4':
        case 'WaterTower_DRGW':
        case 'watertower_kanaskat_style1':
        case 'watertower_kanaskat_style2':
        case 'watertower_kanaskat_style3':
        case 'watertower_kanaskat_style4':
        case 'WaterTower_Small':
            return radiusFilter(industry.location, tree, 10_00); // 10m
        case 'engineshed_style1':
        case 'engineshed_style2':
        case 'engineshed_style3':
        case 'engineshed_style4':
        {
            const p0local = {x: 500, y: 0, z: 0};
            const p1local = {x: 1600, y: 0, z: 0};
            const p0 = vectorSum(industry.location, rotateVector(p0local, industry.rotation));
            const p1 = vectorSum(industry.location, rotateVector(p1local, industry.rotation));
            return pillFilter(tree, p0, p1, 10_00);
        }
        default:
            console.log(`Unknown industry type ${name}`);
            return false;
    }
}

function sandhouseFilter(sandhouse: Sandhouse, tree: Vector): boolean {
    return radiusFilter(sandhouse.location, tree, 10_00); // 10m
}

function spawnFilter(tree: Vector): boolean {
    return rectFilter(674, 2000, 3056, 8513, tree) ||
        radiusFilter({x: 1250, y: -2300}, tree, 50_00) || // 50m
        radiusFilter({x: -6600, y: -1200}, tree, 20_00); // 20m
}

function splineFilter(spline: Spline, tree: Vector): boolean {
    const limit = 4_50; // 4.5m
    const limit2 = limit * limit;
    for (let i = 0; i < spline.segmentsVisible.length; i++) {
        if (!spline.segmentsVisible[i]) continue;
        const d2 = distToSegment2(tree, spline.controlPoints[i], spline.controlPoints[i + 1]);
        if (d2 < limit2) return true;
    }
    return false;
}

function splineTrackFilter(spline: SplineTrack, tree: Vector): boolean {
    const limit = 4_50; // 4.5m
    const limit2 = limit * limit;
    const samples = 10;
    const bezier = hermiteToBezier(spline);
    const bx = bezier.map((v) => v.x);
    const by = bezier.map((v) => v.y);
    const fastFilter = rectFilter(
        Math.min.apply(null, bx) - limit, Math.max.apply(null, bx) + limit,
        Math.min.apply(null, by) - limit, Math.max.apply(null, by) + limit,
        tree);
    if (!fastFilter) return false;
    let pp = {x: NaN, y: NaN};
    for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const p = cubicBezier3(t, bezier);
        if (i > 0) {
            const d2 = distToSegment2(tree, pp, p);
            if (d2 < limit2) return true;
        }
        pp = p;
    }
    return false;
}

function switchFilter(sw: Switch, tree: Vector): boolean {
    return radiusFilter(sw.location, tree, 6_00); // 6m
}

function turntableFilter(turntable: Turntable, tree: Vector): boolean {
    return radiusFilter(turntable.location, tree, 15_00); // 15m
}

function watertowerFilter(watertower: Watertower, tree: Vector): boolean {
    return radiusFilter(watertower.location, tree, 10_00); // 10m
}
