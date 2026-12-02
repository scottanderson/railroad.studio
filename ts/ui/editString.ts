import {EditForm, addField} from './EditForm';
import {GvasString, GvasText, gvasToString} from '../Gvas';
import {stringToText, textToString} from '../util';
import {Studio} from '../Studio';

export function editString(
    target: EditForm | Studio,
    label: string,
    value: GvasString,
    saveValue: (value: GvasString) => void,
) {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.title = 'Null';
    let tempValue = '';
    checkbox.addEventListener('click', () => {
        input.disabled = checkbox.checked;
        if (checkbox.checked) {
            tempValue = input.value;
            input.value = 'null';
        } else {
            input.value = tempValue;
        }
    });
    const input = document.createElement('input');
    input.type = 'text';
    const read = () => checkbox.checked ? null : input.value;
    const write = (value: GvasString) => {
        input.disabled = checkbox.checked = (value === null);
        input.value = value ?? 'null';
        tempValue = value ?? '';
    };
    const save = (value: GvasString) => {
        saveValue(value);
        return value;
    };
    // Layout
    const form = document.createElement('form');
    form.replaceChildren(checkbox, input);
    return addField(target, label, value, {element: form, read, write}, save, gvasToString);
}

export function editText(
    target: EditForm | Studio,
    label: string,
    value: GvasText,
    saveValue: (value: GvasText) => void,
) {
    // Saving the original string, as undo does, puts back the original text rather than a copy built from the string
    const original = textToString(value);
    return editString(target, label, original, (s) => saveValue(s === original ? value : stringToText(s)));
}
