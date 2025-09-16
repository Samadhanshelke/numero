'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Lock, CheckCircle2, Crown } from 'lucide-react';

type TabKey = 'free' | 'pro';

export interface PlanTabsProps {
  isPro: boolean;                 // true if the user has purchased Pro
  onUpgrade: () => void;          // navigate to /pricing or open checkout
  className?: string;
}

export default function PlanTabs({ isPro, onUpgrade, className }: PlanTabsProps) {
  // If user is Pro, allow defaulting to pro; else force free
  const [active, setActive] = useState<TabKey>(isPro ? 'pro' : 'free');

  // Whenever isPro flips from false -> true, move to pro tab automatically (optional)
  useMemo(() => {
    if (isPro) setActive('pro');
    else setActive('free');
  }, [isPro]);

  const handleSelect = (key: TabKey) => {
    if (key === 'pro' && !isPro) {
      // Block switching and nudge upgrade
      onUpgrade();
      return;
    }
    setActive(key);
  };

  return (
    <div className={className}>
      {/* Tab headers */}
      <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-1">
        {/* FREE tab */}
        <button
          type="button"
          onClick={() => handleSelect('free')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition
            ${active === 'free'
              ? 'bg-white/10 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/5'}`}
          aria-selected={active === 'free'}
        >
          Free
        </button>

        {/* PRO tab (locked if !isPro) */}
        <button
          type="button"
          onClick={() => handleSelect('pro')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition inline-flex items-center gap-2
            ${active === 'pro'
              ? 'bg-white/10 text-white'
              : 'text-white/70 hover:text-white hover:bg-white/5'}
            ${!isPro ? 'cursor-not-allowed opacity-70' : ''}`}
          aria-selected={active === 'pro'}
          aria-disabled={!isPro}
          title={!isPro ? 'Pro is locked. Upgrade to access.' : 'Pro'}
        >
          <Crown className="w-4 h-4" />
          Pro
          {!isPro && <Lock className="w-4 h-4" />}
        </button>
      </div>

      {/* Tab panels */}
      <div className="mt-6">
        {active === 'free' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chaldean */}
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h4 className="font-semibold text-white">Chaldean</h4>
              </div>
              <p className="text-sm text-white/70">Ancient Babylonian numerology with compound meanings.</p>
            </div>

            {/* Pythagorean */}
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h4 className="font-semibold text-white">Pythagorean</h4>
              </div>
              <p className="text-sm text-white/70">Classical Western numerology with master numbers.</p>
            </div>

            {/* Kabbalah */}
            <div className="p-5 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h4 className="font-semibold text-white">Kabbalah</h4>
              </div>
              <p className="text-sm text-white/70">Mystical tradition exploring spiritual essence.</p>
            </div>
          </div>
        )}

        {active === 'pro' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Vedic */}
            <div className={`relative p-5 rounded-xl border ${isPro ? 'bg-white/5 border-white/10' : 'bg-white/[.03] border-dashed border-white/10'}`}>
              {!isPro && (
                <div className="absolute inset-0 rounded-xl bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 text-white mb-2">
                      <Lock className="w-4 h-4" />
                      <span className="font-medium">Locked</span>
                    </div>
                    <Button onClick={onUpgrade} className="px-4 py-2">Upgrade to Pro</Button>
                  </div>
                </div>
              )}
              <h4 className="font-semibold text-white mb-1">Vedic Numerology</h4>
              <p className="text-sm text-white/70">Element balance and deeper, Vedic-style insights.</p>
            </div>

            {/* Chinese */}
            <div className={`relative p-5 rounded-xl border ${isPro ? 'bg-white/5 border-white/10' : 'bg-white/[.03] border-dashed border-white/10'}`}>
              {!isPro && (
                <div className="absolute inset-0 rounded-xl bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 text-white mb-2">
                      <Lock className="w-4 h-4" />
                      <span className="font-medium">Locked</span>
                    </div>
                    <Button onClick={onUpgrade} className="px-4 py-2">Upgrade to Pro</Button>
                  </div>
                </div>
              )}
              <h4 className="font-semibold text-white mb-1">Chinese Numerology</h4>
              <p className="text-sm text-white/70">Lo-Shu grid, lucky numbers & Feng Shui guidance.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
