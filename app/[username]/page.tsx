import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Home, Link2 } from 'lucide-react';
import PublicProfileClient, { PublicLinkData, PublicUserData } from '@/components/PublicProfileClient';
import { isBlocked } from '@/lib/auth/guards';
import { downgradeIfExpired, getEffectivePlanKey, getLimits } from '@/lib/entitlements';
import { getFeatureGates, isBackgroundEffectPro, isButtonStylePro } from '@/lib/feature-gates';
import { isFreeGradientPreset } from '@/lib/theme-presets';
import connectDB from '@/server/db/connection';
import LinkModel from '@/server/models/Link';
import UserModel from '@/server/models/User';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: Promise<{ username: string }>;
};

const getPublicProfile = cache(async (username: string) => {
  await connectDB();
  const user = await UserModel.findOne({ username: username.toLowerCase() })
    .select('username name bio avatar coverImage plan planExpiresAt trialEndsAt limitOverrides location theme socialLinks settings status emailVerified verifiedBadge deletedAt')
    .lean();

  if (!user || !user.emailVerified || !user.settings?.isPublic || isBlocked(user.status) || user.deletedAt) {
    return null;
  }

  await downgradeIfExpired(user);
  const [limits, effectivePlan, featureGates] = await Promise.all([
    getLimits(user),
    Promise.resolve(getEffectivePlanKey(user)),
    getFeatureGates(),
  ]);

  const isProUser = effectivePlan !== 'free';
  const rawTheme = user.theme;
  let publicTheme = rawTheme;
  if (!isProUser && rawTheme) {
    const nextTheme = { ...rawTheme };
    if (
      nextTheme.bgStyle === 'image' &&
      featureGates.features.customBackgroundImage === 'pro'
    ) {
      nextTheme.bgStyle = 'gradient';
      nextTheme.gradient = '';
      nextTheme.backgroundImage = undefined;
      nextTheme.backgroundOverlay = undefined;
      nextTheme.backgroundBlur = undefined;
    } else if (
      nextTheme.bgStyle === 'gradient' &&
      nextTheme.gradient &&
      !isFreeGradientPreset(nextTheme.gradient) &&
      featureGates.features.customGradients === 'pro'
    ) {
      nextTheme.gradient = '';
    }
    if (isBackgroundEffectPro(featureGates, nextTheme.backgroundEffect)) {
      nextTheme.backgroundEffect = 'none';
    }
    if (isButtonStylePro(featureGates, nextTheme.buttonStyle)) {
      nextTheme.buttonStyle = 'rounded';
    }
    publicTheme = nextTheme;
  }

  const now = new Date();
  const links = await LinkModel.find({
    userId: user._id,
    isActive: true,
    isArchived: { $ne: true },
    isFlagged: { $ne: true },
    $and: [
      { $or: [{ scheduledStart: { $exists: false } }, { scheduledStart: null }, { scheduledStart: { $lte: now } }] },
      { $or: [{ scheduledEnd: { $exists: false } }, { scheduledEnd: null }, { scheduledEnd: { $gte: now } }] },
    ],
  })
    .sort({ order: 1, createdAt: -1 })
    .select('_id title url description icon type thumbnail')
    .lean();

  const userData: PublicUserData = {
    username: user.username,
    name: user.name,
    bio: user.bio,
    avatar: user.avatar,
    coverImage: user.coverImage,
    isPremium: effectivePlan !== 'free',
    isVerified: Boolean(user.verifiedBadge),
    location: user.location,
    theme: publicTheme,
    socialLinks: user.socialLinks ? Object.fromEntries(Object.entries(user.socialLinks)) : undefined,
    settings: {
      hideBranding: limits.canRemoveBranding ? (user.settings?.hideBranding ?? false) : false,
    },
  };

  const linkData: PublicLinkData[] = links.map((l) => ({
    _id: String(l._id),
    title: l.title,
    url: l.url,
    description: l.description,
    icon: l.icon,
    type: l.type,
    thumbnail: l.thumbnail,
  }));

  return { user, userData, linkData };
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(username);

  if (!profile) {
    return {
      title: 'Profile Not Found | Droplink',
      description: 'This Droplink profile does not exist or is private.',
    };
  }

  const { user } = profile;
  const title =
    user.settings?.seoTitle ||
    (user.name ? `${user.name} (@${user.username}) | Droplink` : `@${user.username} | Droplink`);
  const description =
    user.settings?.seoDescription || user.bio || `Check out @${user.username}'s links on Droplink.`;
  const customOgImage = user.settings?.ogImage;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(customOgImage ? { images: [customOgImage] } : {}),
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(customOgImage ? { images: [customOgImage] } : {}),
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;
  const profile = await getPublicProfile(username);

  if (!profile) {
    const cleanHandle = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
    const canClaim = cleanHandle.length >= 3 && cleanHandle.length <= 30;

    return (
      <div className="min-h-screen bg-bg-primary text-text-primary relative overflow-hidden flex items-center justify-center p-6">
        <div
          className="pointer-events-none fixed inset-0 z-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 65% 45% at 50% 0%, rgba(20, 99, 255, 0.14), transparent 70%)',
          }}
        />

        <div className="relative z-10 w-full max-w-lg rounded-3xl bg-surface-1 border border-border-subtle p-8 sm:p-10 text-center shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/15 border border-brand/30 text-brand-accent text-xs font-semibold uppercase tracking-wider mb-6">
            <span>404 · Not Found</span>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-surface-2 border border-border-subtle flex items-center justify-center mx-auto mb-5">
            <Link2 className="w-8 h-8 text-brand-accent" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight mb-3">
            Profile or Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-text-muted leading-relaxed mb-8">
            We couldn&apos;t find{' '}
            <span className="font-mono text-text-primary">droplink/{username}</span>. This handle
            may be available to claim, or the profile is set to private.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {canClaim && (
              <Link
                href={`/signup?username=${encodeURIComponent(cleanHandle)}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand hover:bg-brand-hover text-text-on-brand text-sm font-semibold transition"
              >
                <span>Claim @{cleanHandle}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-primary text-sm font-medium transition"
            >
              <Home className="w-4 h-4" />
              <span>Go to Homepage</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <PublicProfileClient userData={profile.userData} links={profile.linkData} />;
}
