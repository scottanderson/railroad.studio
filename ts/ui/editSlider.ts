import {EditForm, addField} from './EditForm';
import {InputTextOptions} from './InputTextOptions';
import {Studio} from '../Studio';

export function editSlider(
    target: EditForm | Studio,
    label: string,
    value: number,
    options: InputTextOptions,
    saveValue: (value: number) => number,
    formatValue: (value: number) => string,
) {
    const input = document.createElement('input');
    input.type = 'range';
    input.classList.add('form-range');
    if (options.max) input.max = options.max;
    if (options.min) input.min = options.min;
    if (options.step) input.step = options.step;
    const preview = document.createElement('pre');
    preview.classList.add('mb-0');
    const read = () => Number(input.value);
    const updatePreview = () => preview.textContent = formatValue(read());
    const write = (value: number) => {
        input.value = String(value);
        updatePreview();
    };
    input.addEventListener('input', updatePreview);
    const form = document.createElement('form');
    form.classList.add('form-group', 'w-100');
    form.replaceChildren(preview, input);
    return addField(target, label, value, {element: form, read, write}, saveValue, formatValue);
}
