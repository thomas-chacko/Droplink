'use client';

import { useEffect, useState } from 'react';
import {
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Github,
  Linkedin,
  Globe,
  ExternalLink,
  Mail,
  Phone,
  Share2,
  QrCode,
  Check,
  X,
  Download,
  MapPin,
  Flag,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { resolveGradientCss } from '@/lib/theme-presets';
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
  location?: string;
  theme?: {
    bgColor?: string;
    textColor?: string;
    bgStyle?: 'light' | 'dark' | 'gradient' | 'image';
    buttonStyle?: 'rounded' | 'square' | 'outline';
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

const iconMap: Record<string, LucideIcon> = {
  globe: Globe,
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  youtube: Youtube,
  github: Github,
  linkedin: Linkedin,
  email: Mail,
  phone: Phone,
  external: ExternalLink,
};

export default function PublicProfileClient({
  userData,
  links,
}: {
  userData: PublicUserData;
  links: PublicLinkData[];
}) {
  const [copied, setCopied] = useState(false);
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

  const buttonRadiusClass = buttonStyle === 'square' ? 'rounded-md' : 'rounded-2xl';
  const buttonSurfaceClass =
    buttonStyle === 'outline'
      ? bgStyle === 'light'
        ? 'border-2 border-slate-900 bg-transparent text-slate-900 hover:bg-slate-900/5'
        : 'border-2 border-white/60 bg-transparent text-white hover:bg-white/10'
      : bgStyle === 'light'
        ? 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-sm'
        : bgStyle === 'dark'
          ? 'bg-slate-900 text-white hover:bg-slate-800 border border-white/10 shadow-lg'
          : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border border-white/20 shadow-lg';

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
          {userData.avatar ? (
            <div className="w-24 h-24 mx-auto rounded-full mb-4 shadow-2xl overflow-hidden ring-2 ring-white/20">
              <Image
                src={userData.avatar}
                alt={userData.name || userData.username}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-24 h-24 mx-auto bg-linear-to-br from-blue-500 to-purple-600 rounded-full mb-4 shadow-2xl flex items-center justify-center">
              <span className="text-4xl font-bold text-white">
                {userData.name?.[0]?.toUpperCase() || userData.username[0].toUpperCase()}
              </span>
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl font-bold mb-1 break-words max-w-full">
            {userData.name || `@${userData.username}`}
          </h1>
          {userData.name && (
            <p className={`text-sm sm:text-base ${subtextClass} mb-2 break-words max-w-full`}>@{userData.username}</p>
          )}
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

              const fallbackIcon = link.type === 'email' ? 'email' : link.type === 'phone' ? 'phone' : 'external';
              const IconComponent = iconMap[link.icon || fallbackIcon] || ExternalLink;

              return (
                <a
                  key={link._id}
                  href={`/r/${link._id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block p-4 ${buttonRadiusClass} ${buttonSurfaceClass} font-medium transition transform hover:scale-[1.02]`}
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
                        <IconComponent className="w-5 h-5 shrink-0 opacity-80" />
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
