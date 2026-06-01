import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Pricing } from '@/components/landing/Pricing'
import { FAQ } from '@/components/landing/FAQ'

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#070b14]">
      <Navbar />
      <main className="pt-24">
        <div className="text-center pt-16 pb-4 px-6">
          <h1 className="text-5xl font-bold text-white mb-4">Pricing</h1>
          <p className="text-slate-400 text-lg">Transparent plans for every business size in Qatar</p>
        </div>
        <Pricing />
        <FAQ />
      </main>
      <Footer />
    </div>
  )
}
