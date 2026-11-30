/**
 * An edit that can be undone and redone.
 */
export type UndoCommand = {
    /** Describes the edit in the undo history */
    label: string;
    redo: () => void;
    undo: () => void;
};

/**
 * A list of edits, and how far through them the save currently is.
 */
export class UndoHistory {
    private commands: UndoCommand[] = [];
    private index = 0;

    /**
     * Add an edit that has just been made. Edits that were undone can no longer be redone.
     * @param {UndoCommand} command
     */
    add(command: UndoCommand): void {
        this.commands.splice(this.index, Infinity, command);
        this.index = this.commands.length;
    }

    canRedo(): boolean {
        return this.index < this.commands.length;
    }

    canUndo(): boolean {
        return this.index > 0;
    }

    /**
     * Forget every edit, for when the save has changed in a way that can't be undone.
     */
    clear(): void {
        this.commands = [];
        this.index = 0;
    }

    /**
     * The label of every edit, oldest first, including edits that were undone and can be redone.
     * @return {string[]}
     */
    labels(): string[] {
        return this.commands.map((command) => command.label);
    }

    /**
     * How many edits are currently applied, counting from the oldest.
     * @return {number}
     */
    position(): number {
        return this.index;
    }

    /**
     * Redo the last edit that was undone.
     * @return {boolean} false if there was nothing to redo
     */
    redo(): boolean {
        if (!this.canRedo()) return false;
        this.commands[this.index++].redo();
        return true;
    }

    /**
     * Undo the last edit.
     * @return {boolean} false if there was nothing to undo
     */
    undo(): boolean {
        if (!this.canUndo()) return false;
        this.commands[--this.index].undo();
        return true;
    }
}
