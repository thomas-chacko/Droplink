import { MetadataRoute } from 'next';
import connectDB from '@/server/db/connection';
import UserModel from '@/server/models/User';

export const revalidate = 3600;

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
}> = [
  { path: '', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/pricing', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.85 },
  { path: '/help', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/signup', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/login', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/privacy', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/terms', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/cookies', changeFrequency: 'monthly', priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://droplink-web.vercel.app').replace(/\/$/, '');
  const now = new Date();

  const routes: MetadataRoute.Sitemap = STATIC_ROUTES.map((item) => ({
    url: `${baseUrl}${item.path}`,
    lastModified: now,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  try {
    await connectDB();
    const users = await UserModel.find({
      'settings.isPublic': true,
      emailVerified: true,
      status: 'active',
      deletedAt: { $exists: false },
    })
      .select('username updatedAt')
      .lean<{ username: string; updatedAt?: Date }[]>();

    const userRoutes: MetadataRoute.Sitemap = users.map((user) => ({
      url: `${baseUrl}/${user.username}`,
      lastModified: user.updatedAt ? new Date(user.updatedAt) : now,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

    return [...routes, ...userRoutes];
  } catch (error) {
    console.error('Sitemap generation error:', error);
    return routes;
  }
}
