import {Railroad} from './Railroad';
import {Studio} from './Studio';
import {UndoCommand} from './UndoHistory';

export class VegetationUtil {
    private readonly railroad: Railroad;
    private readonly recordEdit;
    private readonly setTitle;

    constructor(studio: Studio) {
        this.railroad = studio.railroad;
        this.recordEdit = (command: UndoCommand) => studio.recordEdit(command);
        this.setTitle = (title: string) => studio.setTitle(title);
    }

    /**
     * Replant all vegetation, as one edit.
     * @param {Function} onChange called after the vegetation changes, including by undo and redo
     */
    async plantAll(onChange: () => void) {
        const before = this.railroad.vegetation.length;
        if (before === 0) return;
        const vegetation = this.railroad.vegetation;
        const set = (value: typeof vegetation) => {
            this.railroad.vegetation = value;
            onChange();
        };
        set([]);
        this.recordEdit({
            label: `Replanted ${before} vegetation`,
            redo: () => set([]),
            undo: () => set(vegetation),
        });
        this.setTitle(`Replanted ${before} vegetation`);
    }
}
