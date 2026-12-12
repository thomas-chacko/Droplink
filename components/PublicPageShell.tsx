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
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col overflow-x-hidden">
      <Header />
      <main className="flex-1 w-full container mx-auto px-4 sm:px-6 lg:px-12 pt-6 sm:pt-10 pb-12 sm:pb-16">
        <div className="mb-6 sm:mb-8 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2.5 tracking-tight break-words">{title}</h1>
          {subtitle && <p className="text-base sm:text-lg text-blue-200 max-w-3xl">{subtitle}</p>}
        </div>
        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 text-blue-100 space-y-6 leading-relaxed">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
