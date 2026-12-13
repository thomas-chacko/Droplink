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
    <div className="relative min-h-screen bg-[#09090B] text-zinc-100 flex flex-col overflow-x-clip">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-blue-600/10 blur-[140px]" />
      </div>
      <div className="relative z-10 flex flex-col flex-1">
        <Header />
        <main className="flex-1 w-full container mx-auto px-4 sm:px-6 lg:px-12 pt-6 sm:pt-10 pb-12 sm:pb-16">
          <div className="mb-6 sm:mb-8 text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2.5 tracking-tight break-words">{title}</h1>
            {subtitle && <p className="text-base sm:text-lg text-zinc-400 max-w-3xl">{subtitle}</p>}
          </div>
          <div className="bg-[#111318] border border-white/[0.08] rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 text-zinc-200 space-y-6 leading-relaxed">
            {children}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
