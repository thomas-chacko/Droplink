import { ImageResponse } from 'next/og';
import { isBlocked } from '@/lib/auth/guards';
import connectDB from '@/server/db/connection';
import UserModel from '@/server/models/User';

export const runtime = 'nodejs';
export const alt = 'Droplink Creator Profile';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  let displayName = `@${username}`;
  let handle = `@${username}`;
  let bio = 'All my important links in one place on Droplink.';

  try {
    await connectDB();
    const user = await UserModel.findOne({ username: username.toLowerCase() })
      .select('username name bio status emailVerified settings deletedAt')
      .lean<{
        username: string;
        name?: string;
        bio?: string;
        status?: 'active' | 'suspended' | 'banned' | 'pending';
        emailVerified?: boolean;
        deletedAt?: Date;
        settings?: { isPublic?: boolean };
      } | null>();

    if (user && user.emailVerified && user.settings?.isPublic && !isBlocked(user.status ?? 'active') && !user.deletedAt) {
      displayName = user.name || `@${user.username}`;
      handle = `@${user.username}`;
      if (user.bio) {
        bio = user.bio.length > 130 ? `${user.bio.slice(0, 127)}...` : user.bio;
      }
    }
  } catch {
    // Fallback to clean handle card if DB lookup fails during edge/static inspection
  }

  const initial = (displayName.replace(/^@/, '')[0] || 'D').toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090B',
          backgroundImage:
            'radial-gradient(circle at 85% 15%, rgba(37, 99, 235, 0.28), transparent 55%), radial-gradient(circle at 15% 85%, rgba(79, 70, 229, 0.2), transparent 55%)',
          padding: '64px',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Pill */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              fontSize: '22px',
              fontWeight: 600,
              color: '#93C5FD',
            }}
          >
            <span>droplink/{username.toLowerCase()}</span>
          </div>

          <div style={{ fontSize: '24px', fontWeight: 700, color: '#A1A1AA' }}>Droplink</div>
        </div>

        {/* Center Creator Card */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '36px' }}>
          <div
            style={{
              width: '132px',
              height: '132px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #3B82F6, #6366F1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '58px',
              fontWeight: 800,
              color: '#FFFFFF',
              border: '4px solid rgba(255,255,255,0.18)',
            }}
          >
            {initial}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '820px' }}>
            <div style={{ fontSize: '56px', fontWeight: 800, lineHeight: 1.1, color: '#FFFFFF' }}>
              {displayName}
            </div>
            {displayName !== handle && (
              <div style={{ fontSize: '28px', fontWeight: 600, color: '#60A5FA' }}>{handle}</div>
            )}
            <div style={{ fontSize: '26px', lineHeight: 1.4, color: '#A1A1AA', marginTop: '6px' }}>
              {bio}
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#71717A',
          }}
        >
          <span>View all links, socials &amp; QR code</span>
          <span style={{ color: '#E4E4E7', fontWeight: 600 }}>droplink-web.vercel.app</span>
        </div>
      </div>
    ),
    size
  );
}
