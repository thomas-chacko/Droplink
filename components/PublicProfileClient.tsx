'use client';

import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Share2,
  QrCode,
  Check,
  X,
  Download,
  MapPin,
  Flag,
  Copy,
  IndianRupee,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import BrandIcon from '@/components/BrandIcon';
import ProfileEffectOverlay from '@/components/ProfileEffectOverlay';
import {
  buildUpiDeepLink,
  extractUpiId,
  getSpotifyEmbedUrl,
  getYouTubeEmbedUrl,
} from '@/lib/rich-cards';
import {
  getButtonClasses,
  getGoogleFontHref,
  resolveGradientCss,
  type BackgroundEffectKey,
  type ButtonStyleKey,
} from '@/lib/theme-presets';
import QRCode from 'qrcode';
import { LIVE_URL } from '@/constants/constant';
import type { LinkType } from '@/constants/enums';

export interface PublicUserData {
  username: string;
  name?: string;
  bio?: string;
  avatar?: string;
  coverImage?: string;
  isPremium: boolean;
  isVerified?: boolean;
  location?: string;
  theme?: {
    bgColor?: string;
    textColor?: string;
    bgStyle?: 'light' | 'dark' | 'gradient' | 'image';
    buttonStyle?: ButtonStyleKey;
    backgroundEffect?: BackgroundEffectKey;
    fontFamily?: string;
    backgroundImage?: string;
    backgroundOverlay?: number;
    backgroundBlur?: number;
    gradient?: string;
  };
  socialLinks?: Record<string, string>;
  settings?: {
    hideBranding?: boolean;
  };
}

export interface PublicLinkData {
  _id: string;
  title: string;
  url?: string;
  description?: string;
  icon?: string;
  type: LinkType;
  thumbnail?: string;
}

function UpiPayCard({
  link,
  buttonClasses,
  subtextClass,
}: {
  link: PublicLinkData;
  buttonClasses: string;
  subtextClass: string;
}) {
  const [copiedId, setCopiedId] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [upiQrUrl, setUpiQrUrl] = useState<string | null>(null);

  const upiId = extractUpiId(link.url) || link.url || '';
  const deepLink = buildUpiDeepLink(link.url, link.title, link.description);

  const handleCopyUpi = async () => {
    if (!upiId || typeof navigator === 'undefined' || !navigator.clipboard) return;
    await navigator.clipboard.writeText(upiId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleToggleQr = async () => {
    const next = !showQr;
    setShowQr(next);
    if (next && !upiQrUrl && deepLink) {
      try {
        const dataUrl = await QRCode.toDataURL(deepLink, {
          width: 220,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
        });
        setUpiQrUrl(dataUrl);
      } catch {
        setUpiQrUrl(null);
      }
    }
  };

  return (
    <div className={`p-4 ${buttonClasses} transition-all duration-200 space-y-3`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
            <IndianRupee className="w-4 h-4" />
          </div>
          <div className="min-w-0 text-left">
            <p className="truncate font-semibold">{link.title}</p>
            <p className={`text-xs truncate ${subtextClass}`}>
              {upiId}
              {link.description ? ` · ${link.description}` : ''}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
          UPI
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`/r/${link._id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
        >
          <IndianRupee className="w-3.5 h-3.5" />
          Pay via UPI
        </a>
        <button
          type="button"
          onClick={handleCopyUpi}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium transition-colors"
        >
          {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedId ? 'Copied ID' : 'Copy UPI ID'}
        </button>
        {deepLink && (
          <button
            type="button"
            onClick={handleToggleQr}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium transition-colors"
          >
            <QrCode className="w-3.5 h-3.5" />
            {showQr ? 'Hide QR' : 'Scan QR'}
          </button>
        )}
      </div>

      {showQr && upiQrUrl && (
        <div className="pt-2 flex flex-col items-center gap-2 border-t border-white/10">
          <div className="bg-white p-2.5 rounded-xl">
            <img src={upiQrUrl} alt={`UPI QR for ${upiId}`} className="w-40 h-40" />
          </div>
          <p className={`text-[11px] ${subtextClass}`}>Scan with GPay, PhonePe, Paytm, or any UPI app</p>
        </div>
      )}
    </div>
  );
}

export default function PublicProfileClient({
  userData,
  links,
}: {
  userData: PublicUserData;
  links: PublicLinkData[];
}) {
  const [copied, setCopied] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('spam');
  const [reportDetails, setReportDetails] = useState('');
  const [reportMsg, setReportMsg] = useState('');

  useEffect(() => {
    fetch('/api/track/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: userData.username,
        referrer: typeof document !== 'undefined' ? document.referrer : undefined,
      }),
    }).catch(() => {});
  }, [userData.username]);

  const bgStyle = userData.theme?.bgStyle ?? 'gradient';
  const buttonStyle = userData.theme?.buttonStyle ?? 'rounded';
  const backgroundEffect = userData.theme?.backgroundEffect ?? 'none';
  const customGradient = userData.theme?.gradient;
  const fontFamily = userData.theme?.fontFamily;
  const backgroundImage = userData.theme?.backgroundImage;
  const backgroundOverlay =
    typeof userData.theme?.backgroundOverlay === 'number' ? userData.theme.backgroundOverlay : 45;
  const backgroundBlur =
    typeof userData.theme?.backgroundBlur === 'number' ? userData.theme.backgroundBlur : 0;

  const bgClass =
    bgStyle === 'light'
      ? 'bg-slate-100 text-slate-900'
      : bgStyle === 'dark'
        ? 'bg-slate-950 text-white'
        : bgStyle === 'image'
          ? 'bg-slate-950 text-white'
          : 'bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white';

  const subtextClass = bgStyle === 'light' ? 'text-slate-600' : 'text-blue-200';

  const buttonClasses = getButtonClasses(buttonStyle, bgStyle);
  // Multi-line embeds and UPI cards need card-friendly corners instead of pill (`rounded-full`) clipping.
  const richCardClasses = buttonClasses.replace(/\brounded-full\b/g, 'rounded-2xl');
  const googleFontHref = getGoogleFontHref(fontFamily);

  useEffect(() => {
    if (!googleFontHref) return;
    let linkEl = document.querySelector('link[data-droplink-font="profile"]') as HTMLLinkElement | null;
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.rel = 'stylesheet';
      linkEl.setAttribute('data-droplink-font', 'profile');
      document.head.appendChild(linkEl);
    }
    linkEl.href = googleFontHref;
  }, [googleFontHref]);

  const getProfileUrl = () =>
    typeof window !== 'undefined' ? window.location.href : `${LIVE_URL}/${userData.username}`;

  const handleShare = async () => {
    const url = getProfileUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: userData.name || `@${userData.username}`,
          text: userData.bio || `Check out @${userData.username} on Droplink`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenQr = async () => {
    setQrOpen(true);
    if (!qrDataUrl) {
      try {
        const dataUrl = await QRCode.toDataURL(getProfileUrl(), {
          width: 280,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
        });
        setQrDataUrl(dataUrl);
      } catch (err) {
        console.error('Failed to generate QR code:', err);
      }
    }
  };

  return (
    <div
      style={{
        ...(bgStyle === 'gradient' && customGradient ? { background: resolveGradientCss(customGradient) } : {}),
        ...(fontFamily ? { fontFamily } : {}),
      }}
      className={`relative min-h-screen ${bgClass} flex flex-col items-center justify-between p-4 sm:p-6 overflow-x-hidden`}
    >
      {bgStyle === 'image' && backgroundImage && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={backgroundImage}
            alt=""
            fetchPriority="high"
            decoding="async"
            style={{
              filter: backgroundBlur > 0 ? `blur(${backgroundBlur}px)` : undefined,
            }}
            className={`w-full h-full object-cover ${backgroundBlur > 0 ? 'scale-105' : ''}`}
          />
          <div
            style={{ backgroundColor: `rgba(2, 6, 23, ${backgroundOverlay / 100})` }}
            className="absolute inset-0"
          />
        </div>
      )}
      <ProfileEffectOverlay effect={backgroundEffect} isLightBg={bgStyle === 'light'} />
      <div className="relative z-10 w-full max-w-2xl">
        {/* Top Share & QR Actions */}
        <div className="flex justify-end gap-2 mb-6">
          <button
            type="button"
            onClick={handleOpenQr}
            aria-label="Show QR Code"
            className={`p-2.5 rounded-full transition ${
              bgStyle === 'light'
                ? 'bg-white text-slate-700 hover:bg-slate-200 shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <QrCode className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share Profile"
            className={`px-3.5 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition ${
              bgStyle === 'light'
                ? 'bg-white text-slate-700 hover:bg-slate-200 shadow-sm'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Share'}</span>
          </button>
        </div>

        {/* Profile Header */}
        <div className="text-center mb-8">
          {userData.coverImage && !coverFailed && (
            <div className="relative w-full h-36 sm:h-44 rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/15 mb-0">
              <Image
                src={userData.coverImage}
                alt={`${userData.name || userData.username} cover`}
                fill
                unoptimized
                sizes="(max-width: 672px) 100vw, 672px"
                onError={() => setCoverFailed(true)}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>
          )}

          {userData.avatar ? (
            <div
              className={`relative z-10 w-24 h-24 mx-auto rounded-full mb-4 shadow-2xl overflow-hidden ring-4 ${
                bgStyle === 'light' ? 'ring-white' : 'ring-slate-950/70'
              } ${userData.coverImage && !coverFailed ? '-mt-12' : ''}`}
            >
              <Image
                src={userData.avatar}
                alt={userData.name || userData.username}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className={`relative z-10 w-24 h-24 mx-auto bg-linear-to-br from-blue-500 to-purple-600 rounded-full mb-4 shadow-2xl flex items-center justify-center ring-4 ${
                bgStyle === 'light' ? 'ring-white' : 'ring-slate-950/70'
              } ${userData.coverImage && !coverFailed ? '-mt-12' : ''}`}
            >
              <span className="text-4xl font-bold text-white">
                {userData.name?.[0]?.toUpperCase() || userData.username[0].toUpperCase()}
              </span>
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl font-bold mb-1 break-words max-w-full inline-flex items-center justify-center gap-1.5">
            <span>{userData.name || `@${userData.username}`}</span>
            {userData.isVerified && (
              <span
                title="Verified Lifetime Pro"
                aria-label="Verified Lifetime Pro"
                className="inline-flex items-center justify-center shrink-0"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" fill="currentColor" aria-hidden="true">
                  <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z" />
                </svg>
              </span>
            )}
          </h1>
          {userData.bio && (
            <p className={`text-sm max-w-md mx-auto ${subtextClass} mb-2 break-words`}>{userData.bio}</p>
          )}
          {userData.location && (
            <p className={`text-xs inline-flex items-center justify-center gap-1 max-w-full ${subtextClass}`}>
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{userData.location}</span>
            </p>
          )}
        </div>

        {/* Links */}
        {links.length > 0 ? (
          <div className="space-y-3.5">
            {links.map((link) => {
              if (link.type === 'header') {
                return (
                  <h2
                    key={link._id}
                    className={`text-sm font-semibold uppercase tracking-wider text-center pt-4 pb-1 ${subtextClass}`}
                  >
                    {link.title}
                  </h2>
                );
              }

              if (link.type === 'youtube') {
                const embedUrl = getYouTubeEmbedUrl(link.url);
                if (embedUrl) {
                  return (
                    <div key={link._id} className={`p-3 sm:p-4 ${richCardClasses} space-y-3`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BrandIcon type="youtube" url={link.url} className="w-5 h-5 text-red-400 shrink-0" />
                          <div className="min-w-0 text-left">
                            <p className="truncate font-semibold text-sm">{link.title}</p>
                            {link.description && (
                              <p className={`text-xs truncate ${subtextClass}`}>{link.description}</p>
                            )}
                          </div>
                        </div>
                        <a
                          href={`/r/${link._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${link.title} on YouTube`}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 shrink-0 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 opacity-80" />
                        </a>
                      </div>
                      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black/40">
                        <iframe
                          src={embedUrl}
                          title={link.title}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    </div>
                  );
                }
              }

              if (link.type === 'spotify') {
                const embedUrl = getSpotifyEmbedUrl(link.url);
                if (embedUrl) {
                  return (
                    <div key={link._id} className={`p-3 sm:p-4 ${richCardClasses} space-y-3`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BrandIcon type="spotify" url={link.url} className="w-5 h-5 text-emerald-400 shrink-0" />
                          <div className="min-w-0 text-left">
                            <p className="truncate font-semibold text-sm">{link.title}</p>
                            {link.description && (
                              <p className={`text-xs truncate ${subtextClass}`}>{link.description}</p>
                            )}
                          </div>
                        </div>
                        <a
                          href={`/r/${link._id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${link.title} on Spotify`}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 shrink-0 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 opacity-80" />
                        </a>
                      </div>
                      <iframe
                        src={embedUrl}
                        title={link.title}
                        width="100%"
                        height="152"
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        className="rounded-xl border-0"
                      />
                    </div>
                  );
                }
              }

              if (link.type === 'upi') {
                return (
                  <UpiPayCard
                    key={link._id}
                    link={link}
                    buttonClasses={richCardClasses}
                    subtextClass={subtextClass}
                  />
                );
              }

              if (link.type === 'whatsapp') {
                return (
                  <a
                    key={link._id}
                    href={`/r/${link._id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block p-4 ${buttonClasses} font-medium transition-all duration-200`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
                          <BrandIcon type="whatsapp" url={link.url} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="truncate font-semibold">{link.title}</p>
                          <p className={`text-xs truncate ${subtextClass}`}>
                            {link.description ? `Message: "${link.description}"` : 'Tap to start WhatsApp chat'}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
                        Chat
                      </span>
                    </div>
                  </a>
                );
              }

              return (
                <a
                  key={link._id}
                  href={`/r/${link._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block p-4 ${buttonClasses} font-medium transition-all duration-200`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {link.thumbnail ? (
                        <Image
                          src={link.thumbnail}
                          alt={link.title}
                          width={36}
                          height={36}
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <BrandIcon
                          url={link.url}
                          type={link.type}
                          iconKey={link.icon}
                          title={link.title}
                          className="w-5 h-5 shrink-0 opacity-90"
                        />
                      )}
                      <div className="min-w-0 text-left">
                        <p className="truncate font-semibold">{link.title}</p>
                        {link.description && (
                          <p className={`text-xs truncate ${subtextClass}`}>{link.description}</p>
                        )}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0 opacity-60" />
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className={`${subtextClass} text-lg`}>No links added yet</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center mt-12 space-y-2">
        {!userData.settings?.hideBranding && (
          <p className={`text-sm ${subtextClass}`}>
            Powered by{' '}
            <Link href="/" className="font-semibold hover:underline">
              Droplink
            </Link>
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setReportMsg('');
            setReportOpen(true);
          }}
          className={`text-xs opacity-60 hover:opacity-100 inline-flex items-center gap-1 ${subtextClass}`}
        >
          <Flag className="w-3 h-3" />
          Report profile
        </button>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full text-white shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Report @{userData.username}</h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {reportMsg ? (
              <p className="text-sm text-emerald-300">{reportMsg}</p>
            ) : (
              <>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-xl text-sm text-white"
                >
                  <option value="spam">Spam</option>
                  <option value="phishing">Phishing / Scam</option>
                  <option value="adult">Adult Content</option>
                  <option value="illegal">Illegal Content</option>
                  <option value="impersonation">Impersonation</option>
                  <option value="other">Other</option>
                </select>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full px-3 py-2 bg-slate-800 border border-white/10 rounded-xl text-sm text-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch('/api/report', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        username: userData.username,
                        reason: reportReason,
                        details: reportDetails || undefined,
                      }),
                    });
                    const json = await res.json();
                    setReportMsg(json.message || 'Report submitted.');
                    setReportDetails('');
                  }}
                  className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-sm"
                >
                  Submit Report
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {qrOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setQrOpen(false)}
        >
          <div
            className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-xs w-full text-center text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">@{userData.username}</h3>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {qrDataUrl ? (
              <div className="bg-white p-3 rounded-xl inline-block mb-4">
                <Image src={qrDataUrl} alt={`QR code for ${userData.username}`} width={220} height={220} unoptimized />
              </div>
            ) : (
              <div className="h-56 flex items-center justify-center text-slate-400 text-sm">Generating QR...</div>
            )}
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`droplink-${userData.username}.png`}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition text-sm"
              >
                <Download className="w-4 h-4" />
                Download QR Code
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
