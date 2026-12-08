import {GvasString, GvasText, gvasToString} from '../Gvas';
import {stringToText, textToString} from '../util';
import {EditForm} from './EditForm';

export function editString(
    editForm: EditForm,
    label: string,
    value: GvasString,
    saveValue: (value: GvasString) => void,
    onInput?: (value: GvasString) => void,
) {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.title = 'Null';
    checkbox.checked = (value === null);
    let tempValue = value ?? '';
    checkbox.addEventListener('click', () => {
        input.disabled = checkbox.checked;
        if (checkbox.checked) {
            tempValue = input.value;
            input.value = 'null';
        } else {
            input.value = tempValue;
        }
        onInput?.(read());
    });
    const input = document.createElement('input');
    input.type = 'text';
    input.disabled = (value === null);
    input.value = value ?? 'null';
    const read = () => checkbox.checked ? null : input.value;
    const write = (value: GvasString) => {
        input.disabled = checkbox.checked = (value === null);
        input.value = value ?? 'null';
        tempValue = value ?? '';
        onInput?.(value);
    };
    // Lets other values in the form follow this one
    if (onInput) input.addEventListener('input', () => onInput(read()));
    const save = (value: GvasString) => {
        saveValue(value);
        return value;
    };
    // Layout
    const form = document.createElement('form');
    form.replaceChildren(checkbox, input);
    return editForm.add(label, value, {element: form, read, write}, save, gvasToString);
}

export function editText(
    editForm: EditForm,
    label: string,
    value: GvasText,
    saveValue: (value: GvasText) => void,
) {
    // Saving the original string, as undo does, puts back the original text rather than a copy built from the string
    const original = textToString(value);
    return editString(editForm, label, original, (s) => saveValue(s === original ? value : stringToText(s)));
}
