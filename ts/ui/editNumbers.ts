import {recordSave, saveContext} from './saveContext';
import {toFloatingPointQuat, toFloatingPointRot, toFloatingPointVec} from '../util';
import {InputTextOptions} from './InputTextOptions';
import {Quadruplet} from '../Railroad';
import {Quaternion} from '../Quaternion';
import {Rotator} from '../Rotator';
import {Studio} from '../Studio';
import {Vector} from '../Vector';

export function editNumbers(
    studio: Studio,
    label: string,
    labels: string[],
    value: number[],
    display: (value: number[]) => string,
    saveValue: (value: number[]) => number[],
    options?: InputTextOptions,
) {
    const formatValue = () => display(value);
    const vstack = document.createElement('div');
    vstack.classList.add('vstack');
    const inputs: HTMLInputElement[] = [];
    value.forEach((_, i) => {
        const input = document.createElement('input');
        inputs.push(input);
        input.type = 'number';
        input.value = String(value[i]);
        input.addEventListener('keydown', (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                save();
            } else if (event.key === 'Escape') {
                event.preventDefault();
                cancel();
            }
        });
        if (options) {
            if (options.min) input.min = options.min;
            if (options.max) input.max = options.max;
            if (options.step) input.step = options.step;
        }
        input.pattern = '[0-9]+';
        input.classList.add('form-control');
        const div = document.createElement('div');
        div.classList.add('form-floating', 'mt-1', 'mb-1');
        const label = document.createElement('label');
        label.textContent = labels[i];
        div.replaceChildren(input, label);
        vstack.appendChild(div);
    });
    const onSave = () => {
        const before = value;
        value = inputs.map((i) => Number(i.value));
        value = saveValue(value);
        recordSave(studio, label, before, value, saveValue, (a, b) => a.every((v, i) => v === b[i]));
        return onCancel();
    };
    const onCancel = () => {
        if (!value.every((v, i) => String(v) === inputs[i].value)) {
            // Restore the original values
            inputs.forEach((input, i) => input.value = String(value[i]));
            return true;
        }
        // Close the edit control
        return false;
    };
    const [pre, save, cancel] = saveContext(vstack, onSave, onCancel, formatValue);
    return pre;
}

export function editIndustryProducts(
    studio: Studio,
    label: string,
    _type: string,
    labels: Quadruplet<string>,
    values: Quadruplet<number>,
    saveValue: (value: number[]) => number[],
): Node {
    const display = (value: number[]) => {
        const zeroPredicate = (v: number): boolean => v === 0;
        if (value.every(zeroPredicate)) return '[Empty]';
        const amounts: Record<string, number> = {};
        for (let i = 0; i < 4; i++) {
            const amount = amounts[labels[i]] ?? 0;
            amounts[labels[i]] = amount + value[i];
        }
        const entries = Object.entries(amounts).filter(([_, v]) => v !== 0);
        const maxLength = Math.max(...entries.map(([_, v]) => String(v).length));
        return entries
            .map(([k, v]) => String(v).padStart(maxLength) + ' ' + k)
            .map((v) => v.padStart(maxLength, ' '))
            .join('\n');
    };
    const options = {
        min: '0',
        step: '1',
    };
    return editNumbers(studio, label, labels, values, display, saveValue, options);
}

export function editQuaternion(
    studio: Studio,
    label: string,
    value: Quaternion,
    saveValue: (value: Quaternion) => Quaternion,
) {
    const encode = (v: Quaternion): number[] => [v.x, v.y, v.z, v.w];
    // eslint-disable-next-line sort-keys
    const decode = (t: number[]): Quaternion => toFloatingPointQuat({x: t[0], y: t[1], z: t[2], w: t[3]});
    const display = (t: number[]) => {
        const xZero = t[0] === 0;
        const yZero = t[1] === 0;
        const zZero = t[2] === 0;
        const wZero = t[3] === 0;
        if (xZero && yZero && zZero && wZero) return '0';
        if (t.every(Number.isInteger)) return `{${t[0]},${t[1]},${t[2]},${t[3]}}`;
        return '[Quaternion]';
    };
    const labels = ['x', 'y', 'z', 'w'];
    const save = (t: number[]) => encode(saveValue(decode(t)));
    return editNumbers(studio, label, labels, encode(value), display, save);
}

export function editRotator(
    studio: Studio,
    label: string,
    value: Rotator,
    saveValue: (value: Rotator) => Rotator,
) {
    const encode = (r: Rotator): number[] => [r.roll, r.yaw, r.pitch];
    // eslint-disable-next-line sort-keys
    const decode = (t: number[]): Rotator => toFloatingPointRot({roll: t[0], yaw: t[1], pitch: t[2]});
    const display = (t: number[]) => {
        if (t[0] === 0 && t[2] === 0) {
            return Number.isInteger(t[1]) ? String(t[1]) : t[1].toFixed(2);
        }
        return '[Rotator]';
    };
    const labels = ['roll', 'yaw', 'pitch'];
    const save = (t: number[]) => encode(saveValue(decode(t)));
    return editNumbers(studio, label, labels, encode(value), display, save);
}

export function editVector(
    studio: Studio,
    label: string,
    value: Vector,
    saveValue: (value: Vector) => Vector,
) {
    const encode = (v: Vector): number[] => [v.x, v.y, v.z];
    const decode = (t: number[]): Vector => toFloatingPointVec({x: t[0], y: t[1], z: t[2]});
    const display = (t: number[]) => {
        const xZero = t[0] === 0;
        const yZero = t[1] === 0;
        const zZero = t[2] === 0;
        if (xZero && yZero && zZero) return '0';
        if (yZero && zZero) return (t[0] > 0) ? `X+${t[0].toFixed(2)}` : `X${t[0].toFixed(2)}`;
        if (xZero && zZero) return (t[1] > 0) ? `Y+${t[1].toFixed(2)}` : `Y${t[1].toFixed(2)}`;
        if (xZero && yZero) return (t[2] > 0) ? `Z+${t[2].toFixed(2)}` : `Z${t[2].toFixed(2)}`;
        if (t.every(Number.isInteger)) return `{${t[0]},${t[1]},${t[2]}}`;
        return '[Vector]';
    };
    const labels = ['x', 'y', 'z'];
    const save = (t: number[]) => encode(saveValue(decode(t)));
    return editNumbers(studio, label, labels, encode(value), display, save);
}
