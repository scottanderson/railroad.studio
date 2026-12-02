import {GvasString, GvasText, gvasToString} from '../Gvas';
import {recordSave, saveContext} from './saveContext';
import {stringToText, textToString} from '../util';
import {Studio} from '../Studio';

export function editString(
    studio: Studio,
    label: string,
    value: GvasString,
    saveValue: (value: GvasString) => void,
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
    });
    const input = document.createElement('input');
    input.type = 'text';
    input.disabled = (value === null);
    input.value = value ?? 'null';
    input.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            save();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            cancel();
        }
    });
    const onSave = () => {
        const before = value;
        value = checkbox.checked ? null : input.value;
        saveValue(value);
        recordSave(studio, label, before, value, saveValue);
        return onCancel();
    };
    const onCancel = () => {
        const newValue = checkbox.checked ? null : input.value;
        if (newValue !== value) {
            // Restore the original value
            input.disabled = checkbox.checked = (value === null);
            input.value = value ?? 'null';
            tempValue = value ?? '';
            return true;
        }
        // Close the edit control
        return false;
    };
    // Layout
    const form = document.createElement('form');
    form.replaceChildren(checkbox, input);
    const formatValue = () => gvasToString(value);
    const [pre, save, cancel] = saveContext(form, onSave, onCancel, formatValue);
    return pre;
}

export function editText(
    studio: Studio,
    label: string,
    value: GvasText,
    saveValue: (value: GvasText) => void,
) {
    // Saving the original string, as undo does, puts back the original text rather than a copy built from the string
    const original = textToString(value);
    return editString(studio, label, original, (s) => saveValue(s === original ? value : stringToText(s)));
}
