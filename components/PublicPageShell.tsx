import Footer from '@/components/Footer';
import Header from '@/components/Header';

export default function PublicPageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-6 md:px-8 lg:px-12 pt-28 pb-16 max-w-4xl">
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">{title}</h1>
          {subtitle && <p className="text-lg text-blue-200">{subtitle}</p>}
        </div>
        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 md:p-10 text-blue-100 space-y-6 leading-relaxed">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
