const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export function formatCountryName(code?: string | null): string | undefined {
    if (!code) return undefined;
    const upper = code.trim().toUpperCase();
    if (upper.length !== 2) return upper;
    try {
        return regionNames.of(upper) || upper;
    } catch {
        return upper;
    }
}
