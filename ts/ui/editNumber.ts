import {EditForm, addField} from './EditForm';
import {InputTextOptions} from './InputTextOptions';
import {Studio} from '../Studio';

export function editNumber(
    target: EditForm | Studio,
    label: string,
    value: number,
    options: InputTextOptions,
    saveValue: (value: number) => number,
    customFormatValue?: (value: number) => string,
) {
    const formatValue = customFormatValue ?? ((value: number) => {
        const num = Number.isInteger(value) ? String(value) : value.toFixed(2);
        return options.max ? `${num} / ${options.max}` : num;
    });
    const input = document.createElement('input');
    input.type = 'number';
    input.classList.add('form-control');
    if (options.max) input.max = options.max;
    if (options.min) input.min = options.min;
    if (options.step) input.step = options.step;
    input.pattern = '[0-9]+';
    const read = () => Number(input.value);
    const write = (value: number) => input.value = String(value);
    return addField(target, label, value, {element: input, read, write}, saveValue, formatValue);
}
