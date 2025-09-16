// app/pricing/page.tsx
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Info, Check, X, Sparkles, Star, Gift, Save, Calendar, ArrowRight } from 'lucide-react';

export default function PricingPage() {
  const router = useRouter();

  return (
    <div
      className="min-h-screen relative overflow-hidden flex items-center justify-center p-8"
      style={{
        background:
          'radial-gradient(ellipse at top, rgba(120, 119, 198, 0.15) 0%, transparent 50%), radial-gradient(ellipse at bottom, rgba(255, 119, 198, 0.15) 0%, transparent 50%), linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      }}
    >
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-24 left-12 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-24 right-12 w-80 h-80 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute top-1/2 left-1/3 w-64 h-64 bg-gradient-to-r from-indigo-500/15 to-purple-500/15 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '4s' }}
        />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)',
            backgroundSize: '50px 50px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      </div>

      {/* Main */}
      <div className="relative z-10 w-full max-w-6xl">
        <header className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-normal gradient-text-cosmic mb-2">
            NUMERO — Pricing
          </h1>
          <p className="text-white/70 max-w-2xl mx-auto">
            Choose the plan that unlocks the numerological insights you need.
            Free plan gives core systems; Pro unlocks advanced systems,
            personalized suggestions, and date-of-birth analysis.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 max-w-4xl mx-auto gap-6">
          {/* Features column */}


          {/* Free plan */}
          <section className="order-1 lg:order-2 p-6 rounded-2xl bg-white/5 border border-white/8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-semibold text-white">Free</h3>
                  <p className="text-sm text-white/60">
                    Forever free — great for exploration
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-extrabold text-white">$0</div>
                  <div className="text-xs text-white/60">Always free</div>
                </div>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-white/80">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Chaldean
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Pythagorean
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400" /> Kabbalah
                </li>

              </ul>
            </div>
            <div className="mt-6">
              <Button
                onClick={() => router.push('/')}
                className="w-full bg-white/6 hover:bg-white/8 border border-white/8"
              >
                Try Free — Analyze a Name
              </Button>
              <p className="text-xs text-white/60 mt-3">
                No credit card required. Includes basic insights only.
              </p>
            </div>
          </section>

          {/* Pro plan */}
          <section className="order-3 lg:order-3 p-6 rounded-2xl bg-gradient-to-b from-purple-600/20 to-pink-600/10 border border-white/12 shadow-lg transform lg:scale-105">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 mb-2">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <h3 className="text-2xl font-semibold text-white">Pro</h3>
                </div>
                <p className="text-sm text-white/60">
                  For creators, consultants & professionals
                </p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-extrabold text-white">$9</div>
                <div className="text-xs text-white/60">per month</div>
              </div>
            </div>

            <div className="mt-4 text-sm text-white/80 space-y-3">
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <strong className="text-white">All Free features</strong>
                  <div className="text-white/60 text-xs">
                    Plus more depth & export options
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <strong className="text-white">Vedic numerology</strong>
                  <div className="text-white/60 text-xs">
                    BaZi-style insights adapted for Latin names
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <strong className="text-white">Chinese numerology</strong>
                  <div className="text-white/60 text-xs">
                    Lo-Shu mapping + lucky numbers
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <strong className="text-white">Name suggestions</strong>
                  <div className="text-white/60 text-xs">
                    Alternate name/brand suggestions tuned for luck
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-emerald-400 mt-1" />
                <div>
                  <strong className="text-white">DOB Analysis</strong>
                  <div className="text-white/60 text-xs">
                    Find numerology by Date of Birth
                  </div>
                </div>
              </div>

        
            </div>

            <div className="mt-6">
              <Button
                onClick={() => router.push('/subscribe')}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-[1.01] flex items-center justify-center gap-2"
              >
                <Gift className="w-4 h-4" />
                Upgrade to Pro
                <ArrowRight className="w-4 h-4" />
              </Button>
              <div className="mt-3 text-xs text-white/60">
                Secure checkout. Cancel anytime. Includes 7-day money-back
                guarantee.
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
