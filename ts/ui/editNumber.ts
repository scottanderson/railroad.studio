import {recordSave, saveContext} from './saveContext';
import {InputTextOptions} from './InputTextOptions';
import {Studio} from '../Studio';

export function editNumber(
    studio: Studio,
    label: string,
    value: number,
    options: InputTextOptions,
    saveValue: (value: number) => number,
    customFormatValue?: (value: number) => string,
) {
    const formatValue = customFormatValue ? () => customFormatValue(value) : () => {
        const num = Number.isInteger(value) ? String(value) : value.toFixed(2);
        return options.max ? `${num} / ${options.max}` : num;
    };
    const input = document.createElement('input');
    input.type = 'number';
    input.classList.add('form-control');
    input.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            save();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            cancel();
        }
    });
    if (options.max) input.max = options.max;
    if (options.min) input.min = options.min;
    if (options.step) input.step = options.step;
    input.pattern = '[0-9]+';
    input.value = String(value);
    const onSave = () => {
        const before = value;
        value = Number(input.value);
        value = saveValue(value);
        recordSave(studio, label, before, value, saveValue);
        return onCancel();
    };
    const onCancel = () => {
        if (Number(input.value) !== value) {
            // Restore the original value
            input.value = String(value);
            return true;
        }
        // Close the edit control
        return false;
    };
    const [pre, save, cancel] = saveContext(input, onSave, onCancel, formatValue);
    return pre;
}
