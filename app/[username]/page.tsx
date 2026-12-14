import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import PublicProfileClient, { PublicLinkData, PublicUserData } from '@/components/PublicProfileClient';
import { isBlocked } from '@/lib/auth/guards';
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
    .select('username name bio avatar coverImage plan location theme socialLinks settings status emailVerified deletedAt')
    .lean();

  if (!user || !user.emailVerified || !user.settings?.isPublic || isBlocked(user.status) || user.deletedAt) {
    return null;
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
    isPremium: user.plan !== 'free',
    location: user.location,
    theme: user.theme,
    socialLinks: user.socialLinks ? Object.fromEntries(Object.entries(user.socialLinks)) : undefined,
    settings: {
      hideBranding: user.settings?.hideBranding ?? false,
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
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">❌</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Profile Not Found</h1>
          <p className="text-blue-200 mb-6">The user you are looking for does not exist or is private.</p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-white text-blue-900 rounded-xl font-semibold hover:bg-blue-50 transition"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return <PublicProfileClient userData={profile.userData} links={profile.linkData} />;
}
