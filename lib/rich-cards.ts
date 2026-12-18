/**
 * Shared helpers for Rich Interactive Cards:
 * YouTube embeds, Spotify embeds, WhatsApp click-to-chat, and UPI Pay Me cards.
 */

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const SPOTIFY_KINDS = new Set(["track", "album", "playlist", "episode", "show", "artist"]);
const UPI_ID_RE = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

export function extractYouTubeId(rawUrl?: string | null): string | null {
    if (!rawUrl) return null;
    try {
        const parsed = new URL(rawUrl.trim());
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

        if (host === "youtu.be") {
            const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
            return YOUTUBE_ID_RE.test(id) ? id : null;
        }

        if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
            const vParam = parsed.searchParams.get("v");
            if (vParam && YOUTUBE_ID_RE.test(vParam)) return vParam;

            const parts = parsed.pathname.split("/").filter(Boolean);
            if (parts.length >= 2 && ["shorts", "embed", "live", "v"].includes(parts[0])) {
                return YOUTUBE_ID_RE.test(parts[1]) ? parts[1] : null;
            }
        }
    } catch {
        return null;
    }
    return null;
}

export function getYouTubeEmbedUrl(rawUrl?: string | null): string | null {
    const id = extractYouTubeId(rawUrl);
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export function getSpotifyEmbedUrl(rawUrl?: string | null): string | null {
    if (!rawUrl) return null;
    try {
        const parsed = new URL(rawUrl.trim());
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
        if (host !== "open.spotify.com") return null;

        const parts = parsed.pathname.split("/").filter(Boolean);
        // Handle optional locale prefix like /intl-en/track/<id>
        const offset = parts[0]?.startsWith("intl-") ? 1 : 0;
        const kind = parts[offset];
        const id = parts[offset + 1];

        if (!kind || !id || !SPOTIFY_KINDS.has(kind) || !/^[a-zA-Z0-9]{10,40}$/.test(id)) {
            return null;
        }
        return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`;
    } catch {
        return null;
    }
}

export function isValidWhatsAppInput(rawValue?: string | null): boolean {
    if (!rawValue) return false;
    const trimmed = rawValue.trim();
    if (/^https?:\/\//i.test(trimmed)) {
        try {
            const parsed = new URL(trimmed);
            const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
            return host === "wa.me" || host.endsWith("whatsapp.com");
        } catch {
            return false;
        }
    }
    const digits = trimmed.replace(/[^\d]/g, "");
    return digits.length >= 7 && digits.length <= 15;
}

export function buildWhatsAppUrl(rawValue?: string | null, prefillText?: string | null): string | null {
    if (!rawValue) return null;
    const trimmed = rawValue.trim();
    if (/^https?:\/\//i.test(trimmed)) {
        try {
            const parsed = new URL(trimmed);
            if (prefillText && !parsed.searchParams.has("text")) {
                parsed.searchParams.set("text", prefillText);
            }
            return parsed.toString();
        } catch {
            return null;
        }
    }
    const digits = trimmed.replace(/[^\d]/g, "");
    if (digits.length < 7 || digits.length > 15) return null;
    const base = `https://wa.me/${digits}`;
    return prefillText ? `${base}?text=${encodeURIComponent(prefillText)}` : base;
}

export function extractUpiId(rawValue?: string | null): string | null {
    if (!rawValue) return null;
    const trimmed = rawValue.trim();
    if (UPI_ID_RE.test(trimmed)) return trimmed;

    if (trimmed.toLowerCase().startsWith("upi://")) {
        try {
            const parsed = new URL(trimmed);
            const pa = parsed.searchParams.get("pa")?.trim() ?? "";
            return UPI_ID_RE.test(pa) ? pa : null;
        } catch {
            return null;
        }
    }
    return null;
}

export function isValidUpiInput(rawValue?: string | null): boolean {
    return Boolean(extractUpiId(rawValue));
}

export function buildUpiDeepLink(rawValue?: string | null, payeeName?: string | null, note?: string | null): string | null {
    const upiId = extractUpiId(rawValue);
    if (!upiId) return null;

    const trimmed = (rawValue ?? "").trim();
    if (trimmed.toLowerCase().startsWith("upi://")) {
        return trimmed;
    }

    const params = new URLSearchParams({
        pa: upiId,
        pn: (payeeName || "Droplink Creator").trim().slice(0, 60),
        cu: "INR",
    });
    if (note && note.trim()) {
        params.set("tn", note.trim().slice(0, 80));
    }
    return `upi://pay?${params.toString()}`;
}
