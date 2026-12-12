import Footer from '@/components/Footer';
import Header from '@/components/Header';
import PricingSection from '@/components/PricingSection';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col">
      <Header />
      <main className="flex-1 pt-24 pb-12">
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
