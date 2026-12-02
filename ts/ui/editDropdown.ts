import {EditForm, addField} from './EditForm';
import {IndustryName, IndustryType, industryNames, isIndustryName, legacyIndustryNames} from '../industries';
import {SplineTrackType} from '../SplineTrackType';
import {Studio} from '../Studio';

export function editDropdown(
    target: EditForm | Studio,
    label: string,
    value: string,
    options: Record<string, string>,
    saveValue: (value: string) => unknown,
): Node {
    const select = document.createElement('select');
    select.classList.add('form-select');
    for (const [value, text] of Object.entries(options)) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
    }
    const read = () => select.value;
    const write = (value: string) => select.value = value;
    const save = (value: string) => {
        saveValue(value);
        return value;
    };
    const formatValue = (value: string) => options[value] || 'Unknown';
    return addField(target, label, value, {element: select, read, write}, save, formatValue);
}

export function editIndustryName(
    target: EditForm | Studio,
    label: string,
    name: IndustryName,
    saveValue: (value: IndustryName) => void,
): Node {
    const save = (value: string) => saveValue(value as IndustryName);
    return editDropdown(target, label, name, industryNames, save);
}

export function editIndustryType(
    target: EditForm | Studio,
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
    return editDropdown(target, label, String(type), options, save);
}

export function editTrackType(
    target: EditForm | Studio,
    label: string,
    type: SplineTrackType,
    saveValue: (value: SplineTrackType) => unknown,
): Node {
    const options = Object.fromEntries(
        Object.values(SplineTrackType)
            .map((v) => [v, v]));
    const save = (value: string) => saveValue(value as SplineTrackType);
    return editDropdown(target, label, type, options, save);
}
