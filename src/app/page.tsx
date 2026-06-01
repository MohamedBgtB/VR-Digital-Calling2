import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Hero } from '@/components/landing/Hero'
import { Features } from '@/components/landing/Features'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { AiDemo } from '@/components/landing/AiDemo'
import { AnalyticsPreview } from '@/components/landing/AnalyticsPreview'
import { Testimonials } from '@/components/landing/Testimonials'
import { Pricing } from '@/components/landing/Pricing'
import { FAQ } from '@/components/landing/FAQ'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#070b14]">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <AiDemo />
        <AnalyticsPreview />
        <Testimonials />
        <Pricing />
        <FAQ />
        {/* CTA Banner */}
        <section className="py-24 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-700" />
              <div className="absolute inset-0 opacity-30"
                style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)' }} />
              <div className="relative z-10 text-center py-16 px-8">
                <h2 className="text-4xl font-bold text-white mb-4">Ready to automate your calls?</h2>
                <p className="text-indigo-200 text-lg mb-8">Join 200+ Qatar businesses already using VR Digital Calling</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/auth/register" className="bg-white text-indigo-700 font-semibold px-8 py-3 rounded-xl hover:bg-indigo-50 transition-all">
                    Start Free 14-Day Trial
                  </Link>
                  <Link href="/demo" className="border border-white/30 text-white font-medium px-8 py-3 rounded-xl hover:bg-white/10 transition-all">
                    Schedule Demo
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
