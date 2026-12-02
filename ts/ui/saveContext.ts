import {Studio} from '../Studio';
import {bootstrapIcon} from './bootstrapIcon';

/**
 * Add a saved edit to the undo history, unless it didn't change anything.
 * @param {Studio} studio
 * @param {string} label describes the edit in the undo history
 * @param {T} before the value before the edit
 * @param {T} after the value that was saved
 * @param {Function} saveValue the function that saved it
 * @param {Function} same whether two values are equal
 */
export function recordSave<T>(
    studio: Studio,
    label: string,
    before: T,
    after: T,
    saveValue: (value: T) => unknown,
    same: (a: T, b: T) => boolean = (a, b) => a === b,
): void {
    if (same(before, after)) return;
    studio.recordEdit({
        label,
        redo: () => saveValue(after),
        undo: () => saveValue(before),
    });
}

export function saveContext(
    input: Node,
    saveAction: () => boolean,
    cancelAction: () => boolean,
    formatValue: () => string,
): [Node, () => void, () => void] {
    const pre = document.createElement('pre');
    pre.classList.add('m-0');
    pre.textContent = formatValue();
    pre.addEventListener('click', () => {
        pre.parentElement?.replaceChildren(div);
    });
    // Save
    const btnSave = document.createElement('button');
    btnSave.classList.add('btn', 'btn-success');
    btnSave.appendChild(bootstrapIcon('bi-save', 'Save'));
    const save = () => {
        const stayOpen = saveAction();
        if (stayOpen) return;
        pre.textContent = formatValue();
        // Close the edit control
        div.parentElement?.replaceChildren(pre);
    };
    btnSave.addEventListener('click', save);
    // Cancel
    const btnCancel = document.createElement('button');
    btnCancel.classList.add('btn', 'btn-danger');
    btnCancel.appendChild(bootstrapIcon('bi-x-circle', 'Cancel'));
    const cancel = () => {
        const stayOpen = cancelAction();
        if (stayOpen) return;
        // Close the edit control
        div.parentElement?.replaceChildren(pre);
    };
    btnCancel.addEventListener('click', cancel);
    // Layout
    const div = document.createElement('div');
    div.classList.add('hstack', 'gap-2');
    div.replaceChildren(input, btnSave, btnCancel);
    return [pre, save, cancel];
}
