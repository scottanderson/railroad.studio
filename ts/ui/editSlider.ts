import {EditForm} from './EditForm';
import {InputTextOptions} from './InputTextOptions';

export function editSlider(
    editForm: EditForm,
    label: string,
    value: number,
    options: InputTextOptions,
    saveValue: (value: number) => number,
    customFormatValue: (value: number) => string,
) {
    const input = document.createElement('input');
    input.type = 'range';
    input.classList.add('form-range');
    if (options.max) input.max = options.max;
    if (options.min) input.min = options.min;
    if (options.step) input.step = options.step;
    input.value = String(value);
    const preview = document.createElement('pre');
    preview.classList.add('mb-0');
    const updatePreview = () => preview.textContent = customFormatValue(Number(input.value));
    const read = () => Number(input.value);
    const write = (value: number) => {
        input.value = String(value);
        updatePreview();
    };
    input.addEventListener('input', updatePreview);
    const form = document.createElement('form');
    form.classList.add('form-group', 'w-100');
    form.replaceChildren(preview, input);
    return editForm.add(label, value, {element: form, read, write}, saveValue, customFormatValue);
}
