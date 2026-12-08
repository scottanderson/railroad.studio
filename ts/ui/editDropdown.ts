import {IndustryName, IndustryType, industryNames, isIndustryName, legacyIndustryNames} from '../industries';
import {EditForm} from './EditForm';
import {SplineTrackType} from '../SplineTrackType';

export function editDropdown(
    editForm: EditForm,
    label: string,
    value: string,
    options: Record<string, string>,
    saveValue: (value: string) => unknown,
    onInput?: (value: string) => void,
): Node {
    const select = document.createElement('select');
    select.classList.add('form-select');
    for (const [value, text] of Object.entries(options)) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
    }
    select.value = String(value);
    const read = () => select.value;
    const write = (value: string) => {
        select.value = value;
        onInput?.(value);
    };
    // Lets other values in the form follow this one
    if (onInput) select.addEventListener('change', () => onInput(select.value));
    const save = (value: string) => {
        saveValue(value);
        return value;
    };
    const formatValue = (value: string) => options[value] || 'Unknown';
    return editForm.add(label, value, {element: select, read, write}, save, formatValue);
}

export function editIndustryName(
    editForm: EditForm,
    label: string,
    name: IndustryName,
    saveValue: (value: IndustryName) => void,
): Node {
    const save = (value: string) => saveValue(value as IndustryName);
    return editDropdown(editForm, label, name, industryNames, save);
}

export function editIndustryType(
    editForm: EditForm,
    label: string,
    type: IndustryType,
    saveValue: (value: IndustryType) => void,
): Node {
    const options: {[key: number]: string} = {};
    for (const [key, value] of Object.entries(legacyIndustryNames)) {
        const type: IndustryType = Number(key);
        const name = value;
        options[type] = isIndustryName(name) ? industryNames[name] : name;
    }
    const save = (value: string) => saveValue(Number(value));
    return editDropdown(editForm, label, String(type), options, save);
}

export function editTrackType(
    editForm: EditForm,
    label: string,
    type: SplineTrackType,
    saveValue: (value: SplineTrackType) => unknown,
): Node {
    const options = Object.fromEntries(
        Object.values(SplineTrackType)
            .map((v) => [v, v]));
    const save = (value: string) => saveValue(value as SplineTrackType);
    return editDropdown(editForm, label, type, options, save);
}
