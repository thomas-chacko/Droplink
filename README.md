# Droplink

A fast, customizable link-in-bio platform for creators, developers, and small businesses. Share all your social profiles, portfolios, and links through one clean URL — **Free forever** or **One-Time Lifetime Pro** with no monthly fees.

Live: [https://droplink-web.vercel.app](https://droplink-web.vercel.app)

## Features

- **Customizable Profiles & Themes**: Light, Dark, Gradient, and Custom Background Image modes with shadow overlay, blur controls, fonts, and live preview
- **Link Management**: Drag-and-drop ordering, link scheduling (start/end dates), section headers, and built-in QR code sharing
- **Privacy-First Analytics**: Views, unique visitors, link clicks, CTR, countries, browsers, OS, referrers, and CSV export
- **Simple Pricing**: Free plan + One-Time Lifetime Pro (region-aware INR/USD pricing configurable from Admin) + Free Trial
- **PWA & Responsive**: Installable Progressive Web App optimized for mobile, tablet, and desktop
- **Secure Auth & Storage**: HttpOnly cookie JWT + refresh rotation, email verification, and Cloudinary image uploads

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Database & State**: MongoDB (Mongoose), Zustand, Axios
- **Media & Email**: Cloudinary, Nodemailer (Mailpit locally / Brevo in production)

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/thomas-chacko/Droplink.git
   cd Droplink
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in the required secrets (`JWT_SECRET`, `MONGODB_URI`, Cloudinary, SMTP) in `.env.local` — see [.env.example](.env.example).

4. **Start local services (MongoDB & Mailpit)**
   ```bash
   docker compose up -d
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3333](http://localhost:3333).

## Documentation

- [Project Plan](docs/PROJECT_PLAN.md) — architecture, models, and roadmap
- [Phase Tracker](docs/PHASE_TRACKER.md) — completed work and upcoming phases

## License & Contact

For questions, bug reports, or contributions, open an issue on GitHub or reach out via the `/contact` page.
