export function bootstrapIcon(className: string, label: string) {
    const i = document.createElement('i');
    i.classList.add('bi', className);
    i.setAttribute('role', 'img');
    i.ariaLabel = label;
    return i;
}
