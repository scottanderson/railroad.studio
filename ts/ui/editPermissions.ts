import {Permission, permissionEqual, permissionLabels, permissionToString} from '../Permission';
import {recordSave, saveContext} from './saveContext';
import {Studio} from '../Studio';

export function editPermissions(
    studio: Studio,
    label: string,
    value: Permission | undefined,
    saveValue: (value: Permission | undefined) => Permission | undefined,
) {
    const formatValue = () => permissionToString(value);
    const vstack = document.createElement('div');
    vstack.classList.add('vstack', 'gap-2');
    const inputs: HTMLInputElement[] = [];
    const fromValue: number = value?.values.length ?? 0;
    const fromKnown = permissionLabels.length;
    for (let i = 0; i < Math.max(fromValue, fromKnown); i++) {
        const hstack = document.createElement('div');
        hstack.classList.add('hstack', 'gap-2');
        const input = document.createElement('input');
        input.id = `permission${i}-${Math.random().toString(36).substring(2, 15)}`;
        input.type = 'checkbox';
        input.title = i < permissionLabels.length ? permissionLabels[i] : `Unknown permission ${i}`;
        input.checked = typeof value !== 'undefined' && value.values[i];
        input.addEventListener('keydown', (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                save();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                cancel();
            }
        });
        inputs.push(input);
        const label = document.createElement('label');
        label.setAttribute('for', input.id);
        label.innerText = input.title;
        hstack.replaceChildren(input, label);
        vstack.appendChild(hstack);
    }
    const getValue = (): Permission | undefined => {
        const values = inputs.map((input) => input.checked);
        return {values};
    };
    const onSave = () => {
        const before = value;
        value = getValue();
        value = saveValue(value);
        recordSave(studio, label, before, value, saveValue, permissionEqual);
        return onCancel();
    };
    const onCancel = () => {
        const inputValue = getValue();
        if (inputValue !== value) {
            // Restore the original value
            inputs.forEach((input, i) => {
                input.checked = typeof value !== 'undefined' && value.values[i];
            });
            if (permissionEqual(inputValue, getValue())) {
                // No effect. Close the edit control
                return false;
            }
            return true;
        }
        // Close the edit control
        return false;
    };
    const preview = document.createElement('pre');
    preview.classList.add('mb-0');
    preview.textContent = formatValue();
    const form = document.createElement('form');
    form.classList.add('form-group', 'w-100');
    form.replaceChildren(vstack);
    const [pre, save, cancel] = saveContext(form, onSave, onCancel, formatValue);
    return pre;
}
