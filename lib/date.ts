export function formatDateDDMMYYYY(value: string | Date): string {
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split("-");
        return `${day}/${month}/${year}`;
    }

    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

export function formatDateTimeDDMMYYYY(value: string | Date): string {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);

    const rawHours = d.getHours();
    const period = rawHours >= 12 ? "PM" : "AM";
    const hours12 = String(rawHours % 12 || 12).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${formatDateDDMMYYYY(d)}, ${hours12}:${minutes} ${period}`;
}
