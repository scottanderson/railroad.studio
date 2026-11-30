import {recordSave, saveContext} from './saveContext';
import {InputTextOptions} from './InputTextOptions';
import {Studio} from '../Studio';

export function editSlider(
    studio: Studio,
    label: string,
    value: number,
    options: InputTextOptions,
    saveValue: (value: number) => number,
    customFormatValue: (value: number) => string,
) {
    const formatValue = () => customFormatValue(value);
    const input = document.createElement('input');
    input.type = 'range';
    input.classList.add('form-range');
    if (options.max) input.max = options.max;
    if (options.min) input.min = options.min;
    if (options.step) input.step = options.step;
    input.value = String(value);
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
        value = Number(input.value);
        value = saveValue(value);
        recordSave(studio, label, before, value, saveValue);
        return onCancel();
    };
    const onCancel = () => {
        const inputValue = Number(input.value);
        if (inputValue !== value) {
            // Restore the original value
            input.value = String(value);
            if (inputValue === Number(input.value)) {
                // The slider was already as close as possible to the original value. Close the edit control
                return false;
            }
            updatePreview();
            return true;
        }
        // Close the edit control
        return false;
    };
    const preview = document.createElement('pre');
    preview.classList.add('mb-0');
    preview.textContent = formatValue();
    const updatePreview = () => preview.textContent = customFormatValue(Number(input.value));
    input.addEventListener('input', updatePreview);
    const form = document.createElement('form');
    form.classList.add('form-group', 'w-100');
    form.replaceChildren(preview, input);
    const [pre, save, cancel] = saveContext(form, onSave, onCancel, formatValue);
    return pre;
}
