import {IndustryName, IndustryType, industryNames, isIndustryName, legacyIndustryNames} from '../industries';
import {recordSave, saveContext} from './saveContext';
import {SplineTrackType} from '../SplineTrackType';
import {Studio} from '../Studio';

export function editDropdown(
    studio: Studio,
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
    select.value = String(value);
    select.addEventListener('keydown', (event: KeyboardEvent) => {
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
        value = select.value;
        saveValue(value);
        recordSave(studio, label, before, value, saveValue);
        return onCancel();
    };
    const onCancel = () => {
        if (select.value !== value) {
            // Restore the original value
            select.value = value;
            return true;
        }
        // Close the edit control
        return false;
    };
    const formatValue = () => (options[value] || 'Unknown');
    const [pre, save, cancel] = saveContext(select, onSave, onCancel, formatValue);
    return pre;
}

export function editIndustryName(
    studio: Studio,
    label: string,
    name: IndustryName,
    saveValue: (value: IndustryName) => void,
): Node {
    const save = (value: string) => saveValue(value as IndustryName);
    return editDropdown(studio, label, name, industryNames, save);
}

export function editIndustryType(
    studio: Studio,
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
    return editDropdown(studio, label, String(type), options, save);
}

export function editTrackType(
    studio: Studio,
    label: string,
    type: SplineTrackType,
    saveValue: (value: SplineTrackType) => unknown,
): Node {
    const options = Object.fromEntries(
        Object.values(SplineTrackType)
            .map((v) => [v, v]));
    const save = (value: string) => saveValue(value as SplineTrackType);
    return editDropdown(studio, label, type, options, save);
}
