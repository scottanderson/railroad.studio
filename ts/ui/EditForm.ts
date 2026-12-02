import {Studio} from '../Studio';
import {bootstrapIcon} from './bootstrapIcon';

/**
 * The inputs for one value in a form.
 */
export type Input<T> = {
    element: HTMLElement;
    /** The value in the inputs */
    read: () => T;
    /** Shows a value in the inputs */
    write: (value: T) => void;
};

type Change = {
    name: string;
    redo: () => void;
    undo: () => void;
};

type Field = {
    changed: () => boolean;
    close: () => void;
    focus: () => void;
    isConnected: () => boolean;
    open: () => void;
    reset: () => void;
    save: () => Change | undefined;
};

// Only one form is open at a time
let openForm: EditForm | undefined;

/**
 * Edits the values of one object, such as a frame, with one Save and one Cancel button for all of them. Each value
 * is shown as text until the form is opened, by clicking a value or the Edit button. Saving the form records one
 * edit in the undo history.
 */
export class EditForm {
    private readonly btnCancel: HTMLButtonElement;
    private readonly btnEdit: HTMLButtonElement;
    private readonly btnSave: HTMLButtonElement;
    private readonly controlsDiv: HTMLDivElement;
    private readonly fields: Field[] = [];
    private readonly inline: boolean;
    private isOpen = false;
    private readonly studio: Studio;
    private readonly what: string;

    /**
     * @param {Studio} studio
     * @param {string} what names the object in the undo history, such as "Betsy #12"
     * @param {boolean} inline puts the Save and Cancel buttons next to the inputs, for a form with one value
     */
    constructor(studio: Studio, what: string, inline = false) {
        this.studio = studio;
        this.what = what;
        this.inline = inline;
        this.btnEdit = document.createElement('button');
        this.btnEdit.classList.add('btn', 'btn-secondary');
        this.btnEdit.title = 'Edit';
        this.btnEdit.appendChild(bootstrapIcon('bi-pencil', 'Edit'));
        this.btnEdit.addEventListener('click', () => this.open());
        this.btnSave = document.createElement('button');
        this.btnSave.classList.add('btn', 'btn-success');
        this.btnSave.title = 'Save';
        this.btnSave.appendChild(bootstrapIcon('bi-save', 'Save'));
        this.btnSave.addEventListener('click', () => this.save());
        this.btnCancel = document.createElement('button');
        this.btnCancel.classList.add('btn', 'btn-danger');
        this.btnCancel.title = 'Cancel';
        this.btnCancel.appendChild(bootstrapIcon('bi-x-circle', 'Cancel'));
        this.btnCancel.addEventListener('click', () => this.cancel());
        this.controlsDiv = document.createElement('div');
        this.controlsDiv.classList.add('hstack', 'gap-2');
        this.updateControls();
    }

    /**
     * The Edit button, which becomes the Save and Cancel buttons while the form is open.
     * @return {HTMLDivElement}
     */
    controls(): HTMLDivElement {
        return this.controlsDiv;
    }

    /**
     * Add a value to the form.
     * @param {string} name names the value in the undo history, such as "Location"
     * @param {T} value
     * @param {Input<T>} input
     * @param {Function} saveValue saves a value, and returns the value as saved
     * @param {Function} format shows a value as text
     * @param {Function} same whether two values are equal
     * @return {Node} the value as text, to put in the page
     */
    add<T>(
        name: string,
        value: T,
        input: Input<T>,
        saveValue: (value: T) => T,
        format: (value: T) => string,
        same: (a: T, b: T) => boolean = (a, b) => a === b,
    ): Node {
        let saved = value;
        // The value as the inputs show it, which can differ from the saved value, such as on a slider
        let shown = value;
        const pre = document.createElement('pre');
        pre.classList.add('m-0');
        pre.textContent = format(saved);
        let container: HTMLElement = input.element;
        if (this.inline) {
            container = document.createElement('div');
            container.classList.add('hstack', 'gap-2');
            container.replaceChildren(input.element, this.controlsDiv);
        }
        input.element.addEventListener('keydown', (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                this.save();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                this.cancel();
            }
        });
        const field: Field = {
            changed: () => !same(input.read(), shown),
            close: () => container.replaceWith(pre),
            focus: () => {
                const target = input.element.matches('input, select') ?
                    input.element :
                    input.element.querySelector('input, select');
                if (target instanceof HTMLElement) target.focus();
            },
            isConnected: () => pre.isConnected || container.isConnected,
            open: () => {
                field.reset();
                pre.replaceWith(container);
            },
            reset: () => {
                input.write(saved);
                shown = input.read();
            },
            save: () => {
                if (!field.changed()) return;
                const before = saved;
                const after = saveValue(input.read());
                saved = after;
                pre.textContent = format(saved);
                if (same(before, after)) return;
                return {name, redo: () => saveValue(after), undo: () => saveValue(before)};
            },
        };
        pre.addEventListener('click', () => this.open(field));
        this.fields.push(field);
        return pre;
    }

    private open(field?: Field) {
        if (this.isOpen) {
            field?.focus();
            return;
        }
        if (openForm?.isOpen && openForm.fields.some((f) => f.isConnected())) {
            if (openForm.changed() && !confirm(`Discard your changes to ${openForm.what}?`)) return;
            openForm.close();
        }
        openForm = this;
        this.isOpen = true;
        this.fields.forEach((f) => f.open());
        this.updateControls();
        (field ?? this.fields[0])?.focus();
    }

    private close() {
        this.fields.forEach((f) => f.close());
        this.isOpen = false;
        this.updateControls();
        if (openForm === this) openForm = undefined;
    }

    private changed(): boolean {
        return this.fields.some((f) => f.changed());
    }

    private save() {
        const changes = this.fields.flatMap((f) => f.save() ?? []);
        this.close();
        if (changes.length === 0) return;
        const names = changes.map((c) => c.name).filter(Boolean);
        this.studio.recordEdit({
            label: names.length > 0 ? `${this.what}: ${names.join(', ')}` : this.what,
            redo: () => changes.forEach((c) => c.redo()),
            undo: () => [...changes].reverse().forEach((c) => c.undo()),
        });
    }

    private cancel() {
        if (this.changed()) {
            // Restore the saved values. Cancel again to close the form.
            this.fields.forEach((f) => f.reset());
        } else {
            this.close();
        }
    }

    private updateControls() {
        if (this.isOpen || this.inline) {
            this.controlsDiv.replaceChildren(this.btnSave, this.btnCancel);
        } else {
            this.controlsDiv.replaceChildren(this.btnEdit);
        }
    }
}

/**
 * Add a value to a form, or edit it by itself with its own Save and Cancel buttons.
 * @param {EditForm | Studio} target the form, or the studio to edit the value by itself
 * @param {string} label names the value in the form, or the whole edit if it is by itself
 * @param {T} value
 * @param {Input<T>} input
 * @param {Function} saveValue saves a value, and returns the value as saved
 * @param {Function} format shows a value as text
 * @param {Function} same whether two values are equal
 * @return {Node} the value as text, to put in the page
 */
export function addField<T>(
    target: EditForm | Studio,
    label: string,
    value: T,
    input: Input<T>,
    saveValue: (value: T) => T,
    format: (value: T) => string,
    same?: (a: T, b: T) => boolean,
): Node {
    if (target instanceof EditForm) return target.add(label, value, input, saveValue, format, same);
    return new EditForm(target, label, true).add('', value, input, saveValue, format, same);
}
