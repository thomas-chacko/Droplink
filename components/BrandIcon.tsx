import React from 'react';
import { Globe, IndianRupee, Mail, Phone } from 'lucide-react';

export type BrandKey =
  | 'instagram'
  | 'youtube'
  | 'whatsapp'
  | 'spotify'
  | 'upi'
  | 'github'
  | 'x'
  | 'linkedin'
  | 'telegram'
  | 'discord'
  | 'tiktok'
  | 'facebook'
  | 'twitch'
  | 'email'
  | 'phone'
  | 'website';

interface BrandMeta {
  key: BrandKey;
  label: string;
}

export function detectBrand(url?: string, type?: string, iconKey?: string, title?: string): BrandMeta {
  const hint = (iconKey || '').trim().toLowerCase();
  if (hint === 'instagram') return { key: 'instagram', label: 'Instagram' };
  if (hint === 'youtube') return { key: 'youtube', label: 'YouTube' };
  if (hint === 'whatsapp') return { key: 'whatsapp', label: 'WhatsApp' };
  if (hint === 'spotify') return { key: 'spotify', label: 'Spotify' };
  if (hint === 'github') return { key: 'github', label: 'GitHub' };
  if (hint === 'twitter' || hint === 'x') return { key: 'x', label: 'X' };
  if (hint === 'linkedin') return { key: 'linkedin', label: 'LinkedIn' };
  if (hint === 'telegram') return { key: 'telegram', label: 'Telegram' };
  if (hint === 'discord') return { key: 'discord', label: 'Discord' };
  if (hint === 'tiktok') return { key: 'tiktok', label: 'TikTok' };
  if (hint === 'facebook') return { key: 'facebook', label: 'Facebook' };
  if (hint === 'twitch') return { key: 'twitch', label: 'Twitch' };

  const raw = (url || '').trim().toLowerCase();
  if (raw.startsWith('mailto:')) return { key: 'email', label: 'Email' };

  let host = raw;
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    host = parsed.hostname.replace(/^www\./, '');
  } catch {
    // Keep raw lowercase string for substring checks
  }

  if (host.includes('instagram.com') || host.includes('instagr.am')) return { key: 'instagram', label: 'Instagram' };
  if (host.includes('youtube.com') || host.includes('youtu.be')) return { key: 'youtube', label: 'YouTube' };
  if (host.includes('wa.me') || host.includes('whatsapp') || host.includes('whatsap')) return { key: 'whatsapp', label: 'WhatsApp' };
  if (host.includes('spotify.com') || host.includes('spoti.fi')) return { key: 'spotify', label: 'Spotify' };
  if (host.includes('github.com') || host.includes('gist.github.com')) return { key: 'github', label: 'GitHub' };
  if (host === 'x.com' || host.endsWith('.x.com') || host.includes('twitter.com')) return { key: 'x', label: 'X' };
  if (host.includes('linkedin.com') || host.includes('lnkd.in')) return { key: 'linkedin', label: 'LinkedIn' };
  if (host === 't.me' || host.includes('telegram.me') || host.includes('telegram.org')) return { key: 'telegram', label: 'Telegram' };
  if (host.includes('discord.gg') || host.includes('discord.com')) return { key: 'discord', label: 'Discord' };
  if (host.includes('tiktok.com')) return { key: 'tiktok', label: 'TikTok' };
  if (host.includes('facebook.com') || host.includes('fb.com') || host.includes('fb.me')) return { key: 'facebook', label: 'Facebook' };
  if (host.includes('twitch.tv')) return { key: 'twitch', label: 'Twitch' };

  // Fallback: check link title (handles custom URLs or typos like whatsap.com)
  const label = (title || '').trim().toLowerCase();
  if (label.includes('instagram')) return { key: 'instagram', label: 'Instagram' };
  if (label.includes('youtube')) return { key: 'youtube', label: 'YouTube' };
  if (label.includes('whatsapp') || label.includes('whatsap') || label.includes('whattsap')) return { key: 'whatsapp', label: 'WhatsApp' };
  if (label.includes('spotify')) return { key: 'spotify', label: 'Spotify' };
  if (label.includes('github')) return { key: 'github', label: 'GitHub' };
  if (label.includes('linkedin')) return { key: 'linkedin', label: 'LinkedIn' };
  if (label.includes('telegram')) return { key: 'telegram', label: 'Telegram' };
  if (label.includes('discord')) return { key: 'discord', label: 'Discord' };
  if (label.includes('tiktok')) return { key: 'tiktok', label: 'TikTok' };
  if (label.includes('facebook')) return { key: 'facebook', label: 'Facebook' };
  if (label.includes('twitch')) return { key: 'twitch', label: 'Twitch' };
  if (label === 'x' || label.includes('twitter')) return { key: 'x', label: 'X' };

  if (type === 'youtube') return { key: 'youtube', label: 'YouTube' };
  if (type === 'spotify') return { key: 'spotify', label: 'Spotify' };
  if (type === 'whatsapp') return { key: 'whatsapp', label: 'WhatsApp' };
  if (type === 'upi' || raw.startsWith('upi://')) return { key: 'upi', label: 'UPI' };
  if (type === 'email' || iconKey === 'email') return { key: 'email', label: 'Email' };
  if (type === 'phone' || iconKey === 'phone' || raw.startsWith('tel:')) return { key: 'phone', label: 'Phone' };

  return { key: 'website', label: 'Website' };
}

export default function BrandIcon({
  url,
  type,
  iconKey,
  title,
  className = 'w-5 h-5 shrink-0',
}: {
  url?: string;
  type?: string;
  iconKey?: string;
  title?: string;
  className?: string;
}) {
  const { key } = detectBrand(url, type, iconKey, title);

  if (key === 'email') return <Mail className={className} aria-hidden="true" />;
  if (key === 'phone') return <Phone className={className} aria-hidden="true" />;
  if (key === 'upi') return <IndianRupee className={className} aria-hidden="true" />;

  switch (key) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .1 5.4.1 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6a12 12 0 0 0 5.9 1.5h.1c6.6 0 12-5.4 12-12 0-3.2-1.3-6.2-3.7-8.4zm-8.4 18.4h-.1a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4a9.9 9.9 0 0 1-1.5-5.3c0-5.5 4.5-9.9 9.9-9.9 2.6 0 5.1 1 7 2.9a9.8 9.8 0 0 1 2.9 7c0 5.5-4.4 9.9-9.9 9.9zm5.4-7.4c-.3-.1-1.8-.9-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z" />
        </svg>
      );
    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.6 0 12 0zm5.5 17.3c-.2.3-.6.4-1 .2-2.7-1.6-6-2-9.9-1.1-.4.1-.8-.2-.9-.6-.1-.4.2-.8.6-.9 4.3-1 8-.6 11 1.3.3.2.4.7.2 1.1zm1.5-3.3c-.3.4-.8.5-1.2.3-3-1.9-7.7-2.4-11.3-1.3-.5.1-.9-.1-1.1-.6-.1-.5.1-.9.6-1.1 4.1-1.2 9.2-.6 12.7 1.5.4.3.5.8.3 1.2zm.1-3.4c-3.7-2.2-9.8-2.4-13.3-1.3-.6.2-1.2-.2-1.3-.7-.2-.6.2-1.2.7-1.3 4-1.2 10.7-1 14.9 1.5.5.3.7 1 .4 1.5-.3.4-.9.6-1.4.3z" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.2 2.25h3.5l-7.6 8.7 9 11.8h-7l-5.5-7.2-6.3 7.2H.8l8.1-9.3L.3 2.25h7.2l5 6.6 5.7-6.6zm-1.2 18.4h1.9L6.4 4.2H4.3l12.7 16.45z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.1zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zm1.8 13H3.5V9h3.6v11.4zM22.2 0H1.8C.8 0 0 .8 0 1.8v20.4c0 1 .8 1.8 1.8 1.8h20.4c1 0 1.8-.8 1.8-1.8V1.8c0-1-.8-1.8-1.8-1.8z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 0a12 12 0 1 0 12 12A12 12 0 0 0 12 0zm5.9 8.2-2 9.4c-.1.7-.5.8-1.1.5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3 5.6-5c.2-.2 0-.3-.4-.1l-6.9 4.3-3-.9c-.6-.2-.6-.6.1-.9l11.6-4.5c.5-.2 1 .1.9.7z" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.2a18.3 18.3 0 0 0-5.6 0L8.6 3a19.8 19.8 0 0 0-4.9 1.4C.6 9-.2 13.5.2 18a20 20 0 0 0 6 3l1.3-2.1a13 13 0 0 1-2-.9l.5-.4a14.2 14.2 0 0 0 12 0l.5.4a13 13 0 0 1-2 .9l1.3 2.1a20 20 0 0 0 6-3c.5-5.2-.8-9.6-3.5-13.6zM8.1 15.2c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm7.8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.4V2h-3.4v13.8a2.9 2.9 0 1 1-2-2.7V9.6a6.4 6.4 0 1 0 5.4 6.3V8.9a8.2 8.2 0 0 0 4.8 1.5V7c-.3 0-.7-.1-1-.3z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.3l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z" />
        </svg>
      );
    case 'twitch':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M4.3 0 1.7 4.3v15.4h5.1V24h2.6l2.6-4.3h4.3l6-6V0H4.3zm16.3 12.9-3.4 3.4h-5.1l-2.6 2.6v-2.6H5.1V1.7h15.4v11.2zM17.1 5.1h-1.7v5.1h1.7V5.1zm-4.7 0h-1.7v5.1h1.7V5.1z" />
        </svg>
      );
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}

