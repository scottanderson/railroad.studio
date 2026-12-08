import {Permission, permissionEqual, permissionLabels, permissionToString} from '../Permission';
import {EditForm} from './EditForm';

export function editPermissions(
    editForm: EditForm,
    label: string,
    value: Permission | undefined,
    saveValue: (value: Permission | undefined) => Permission | undefined,
) {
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
    const write = (value: Permission | undefined) => inputs.forEach((input, i) => {
        input.checked = typeof value !== 'undefined' && value.values[i];
    });
    const form = document.createElement('form');
    form.classList.add('form-group', 'w-100');
    form.replaceChildren(vstack);
    const element = {element: form, read: getValue, write};
    return editForm.add(label, value, element, saveValue, permissionToString, permissionEqual);
}
