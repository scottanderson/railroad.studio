import {EditForm, Input} from './EditForm';
import {InputTextOptions} from './InputTextOptions';

/**
 * A number input, for a form.
 * @param {InputTextOptions} options
 * @return {Input<number>}
 */
export function numberInput(options: InputTextOptions): Input<number> & {element: HTMLInputElement} {
    const input = document.createElement('input');
    input.type = 'number';
    input.classList.add('form-control');
    if (options.max) input.max = options.max;
    if (options.min) input.min = options.min;
    if (options.step) input.step = options.step;
    input.pattern = '[0-9]+';
    const read = () => Number(input.value);
    const write = (value: number) => input.value = String(value);
    return {element: input, read, write};
}

/**
 * Format a number, with its maximum if it has one.
 * @param {number} value
 * @param {string} max
 * @return {string}
 */
export function formatNumber(value: number, max?: string): string {
    const num = Number.isInteger(value) ? String(value) : value.toFixed(2);
    return max ? `${num} / ${max}` : num;
}

export function editNumber(
    editForm: EditForm,
    label: string,
    value: number,
    options: InputTextOptions,
    saveValue: (value: number) => number,
    customFormatValue?: (value: number) => string,
) {
    const formatValue = customFormatValue ?? ((value: number) => formatNumber(value, options.max));
    return editForm.add(label, value, numberInput(options), saveValue, formatValue);
}
