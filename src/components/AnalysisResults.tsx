'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalysisResult } from "@/lib/numerology";
import {
  TrendingUp,
  Star,
  Heart,
  Brain,
  Crown,
  Gem,
  Zap,
  Award,
  Sparkles,
  Eye,
  Target,
  Compass,
  AlertTriangle,
  Lightbulb,
  Shield,
  Flame,
  Infinity,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AnalysisResultsProps {
  result: AnalysisResult;
  inputText: string;
  analysisType: string;
  isPro?: boolean;               // true if user has pro
  onUpgrade?: () => void;        // callback to navigate to pricing/checkout
}

export function AnalysisResults({
  result,
  inputText,
  analysisType,
  isPro = true,
  onUpgrade,
}: AnalysisResultsProps) {
  const [activeTab, setActiveTab] = useState<'free' | 'pro'>(isPro ? 'pro' : 'free');

  // keep tab in sync if isPro changes
  useMemo(() => {
    if (isPro) setActiveTab('pro');
    else setActiveTab('free');
  }, [isPro]);

  const animationClass = '';

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-400";
    if (score >= 80) return "text-green-400";
    if (score >= 70) return "text-lime-400";
    if (score >= 60) return "text-yellow-400";
    if (score >= 50) return "text-orange-400";
    if (score >= 40) return "text-red-400";
    return "text-red-500";
  };

  const getScoreGradient = (score: number) => {
    if (score >= 90) return "from-emerald-500/20 to-green-500/20 border-emerald-400/30";
    if (score >= 80) return "from-green-500/20 to-lime-500/20 border-green-400/30";
    if (score >= 70) return "from-lime-500/20 to-yellow-500/20 border-lime-400/30";
    if (score >= 60) return "from-yellow-500/20 to-orange-500/20 border-yellow-400/30";
    if (score >= 50) return "from-orange-500/20 to-red-500/20 border-orange-400/30";
    if (score >= 40) return "from-red-500/20 to-pink-500/20 border-red-400/30";
    return "from-red-600/20 to-red-700/20 border-red-500/30";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 90) return <Crown className="w-4 h-4" />;
    if (score >= 80) return <Award className="w-4 h-4" />;
    if (score >= 70) return <Gem className="w-4 h-4" />;
    if (score >= 60) return <Star className="w-4 h-4" />;
    if (score >= 50) return <Zap className="w-4 h-4" />;
    return <TrendingUp className="w-4 h-4" />;
  };

  const getRecommendationText = (avgScore: number) => {
    if (avgScore >= 85) return { text: "✨ Exceptionally Powerful", color: "text-emerald-400", bg: "bg-emerald-500/10" };
    if (avgScore >= 75) return { text: "🌟 Highly Recommended", color: "text-green-400", bg: "bg-green-500/10" };
    if (avgScore >= 65) return { text: "⚡ Very Good Choice", color: "text-lime-400", bg: "bg-lime-500/10" };
    if (avgScore >= 55) return { text: "💫 Good Potential", color: "text-yellow-400", bg: "bg-yellow-500/10" };
    if (avgScore >= 45) return { text: "⚠️ Consider Carefully", color: "text-orange-400", bg: "bg-orange-500/10" };
    return { text: "🔍 Explore Alternatives", color: "text-red-400", bg: "bg-red-500/10" };
  };

  // Defensive numeric extraction (in case some systems are missing)
  const chWealth = Number(result?.chaldean?.wealth ?? 0);
  const pyWealth = Number(result?.pythagorean?.wealth ?? 0);
  const kaWealth = Number(result?.kabbalah?.wealth ?? 0);
  const veWealth = Number((result as any)?.vedic?.wealth ?? 0);
  const czWealth = Number((result as any)?.chinese?.wealth ?? 0);

  const chAusp = Number(result?.chaldean?.auspicious ?? 0);
  const pyAusp = Number(result?.pythagorean?.auspicious ?? 0);
  const kaAusp = Number(result?.kabbalah?.auspicious ?? 0);
  const veAusp = Number((result as any)?.vedic?.auspicious ?? 0);
  const czAusp = Number((result as any)?.chinese?.auspicious ?? 0);

  // Average across five systems (use 0 if missing)
  const avgWealth = Math.round((chWealth + pyWealth + kaWealth + veWealth + czWealth) / 5);
  const avgAuspicious = Math.round((chAusp + pyAusp + kaAusp + veAusp + czAusp) / 5);
  const overallScore = Math.round((avgWealth + avgAuspicious) / 2);
  const recommendation = getRecommendationText(overallScore);

  const handleTabClick = (tab: 'free' | 'pro') => {
    // if (tab === 'pro' && !isPro) {
    //   // pro is locked — call upgrade handler if provided
    //   onUpgrade?.();
    //   return;
    // }
    setActiveTab(tab);
  };

  // --- Rendering helpers for the Free / Pro panels ---
// Replace your FreePanel and ProPanel with these implementations:

const FreePanel = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {/* Chaldean (real data) */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
          <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/20">
            <Brain className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="text-white">Chaldean System</div>
            <div className="text-xs font-normal text-white/60">Ancient Babylonian Wisdom</div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Root Number</div>
            <div className="text-2xl font-medium text-white">{result?.chaldean?.root ?? '—'}</div>
          </div>
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Compound</div>
            <div className="text-xl font-medium text-white">{result?.chaldean?.compound ?? '—'}</div>
          </div>
        </div>

        <div className="text-center p-3 glass-strong rounded-lg">
          <h4 className="text-lg font-medium gradient-text-primary">"{result?.chaldean?.codeword ?? '—'}"</h4>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result?.chaldean?.wealth ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon(result?.chaldean?.wealth ?? 0)}
              <span className="text-xs font-medium text-white">Wealth Potential</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor(result?.chaldean?.wealth ?? 0)}`}>
              {result?.chaldean?.wealth ?? 0}%
            </div>
          </div>

          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result?.chaldean?.auspicious ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon(result?.chaldean?.auspicious ?? 0)}
              <span className="text-xs font-medium text-white">Auspiciousness</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor(result?.chaldean?.auspicious ?? 0)}`}>
              {result?.chaldean?.auspicious ?? 0}%
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Positive Traits</h5>
            <p className="text-xs text-white/80">{result?.chaldean?.positiveTraits ?? '—'}</p>
          </div>
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1"><Eye className="w-3 h-3" /> Areas to Watch</h5>
            <p className="text-xs text-white/80">{result?.chaldean?.negativeTraits ?? '—'}</p>
          </div>
        </div>
      </CardContent>
    </Card>

    {/* Pythagorean (real data) */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
          <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20">
            <Star className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <div className="text-white">Pythagorean System</div>
            <div className="text-xs font-normal text-white/60">Classical Western Numerology</div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Root Number</div>
            <div className="text-2xl font-black text-white">{result?.pythagorean?.root ?? '—'}</div>
          </div>
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Compound</div>
            <div className="text-xl font-bold text-white">{result?.pythagorean?.compound ?? '—'}</div>
          </div>
        </div>

        <div className="text-center p-3 glass-strong rounded-lg">
          <h4 className="text-lg font-medium gradient-text-primary">"{result?.pythagorean?.codeword ?? '—'}"</h4>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result?.pythagorean?.wealth ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon(result?.pythagorean?.wealth ?? 0)}
              <span className="text-xs font-medium text-white">Wealth Potential</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor(result?.pythagorean?.wealth ?? 0)}`}>
              {result?.pythagorean?.wealth ?? 0}%
            </div>
          </div>

          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result?.pythagorean?.auspicious ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon(result?.pythagorean?.auspicious ?? 0)}
              <span className="text-xs font-medium text-white">Auspiciousness</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor(result?.pythagorean?.auspicious ?? 0)}`}>
              {result?.pythagorean?.auspicious ?? 0}%
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Positive Traits</h5>
            <p className="text-xs text-white/80">{result?.pythagorean?.positiveTraits ?? '—'}</p>
          </div>
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1"><Eye className="w-3 h-3" /> Areas to Watch</h5>
            <p className="text-xs text-white/80">{result?.pythagorean?.negativeTraits ?? '—'}</p>
          </div>
        </div>
      </CardContent>
    </Card>

    {/* Kabbalah (real data) */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
          <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500/20 to-pink-600/20">
            <Heart className="w-5 h-5 text-pink-400" />
          </div>
          <div>
            <div className="text-white">Kabbalah System</div>
            <div className="text-xs font-normal text-white/60">Sacred Mystical Tradition</div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Root Number</div>
            <div className="text-2xl font-medium text-white">{result?.kabbalah?.root ?? '—'}</div>
          </div>
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Compound</div>
            <div className="text-xl font-medium text-white">{result?.kabbalah?.compound ?? '—'}</div>
          </div>
        </div>

        <div className="text-center p-3 glass-strong rounded-lg">
          <h4 className="text-lg font-medium gradient-text-primary">"{result?.kabbalah?.codeword ?? '—'}"</h4>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result?.kabbalah?.wealth ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon(result?.kabbalah?.wealth ?? 0)}
              <span className="text-xs font-medium text-white">Wealth Potential</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor(result?.kabbalah?.wealth ?? 0)}`}>
              {result?.kabbalah?.wealth ?? 0}%
            </div>
          </div>

          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result?.kabbalah?.auspicious ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon(result?.kabbalah?.auspicious ?? 0)}
              <span className="text-xs font-medium text-white">Auspiciousness</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor(result?.kabbalah?.auspicious ?? 0)}`}>
              {result?.kabbalah?.auspicious ?? 0}%
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Positive Traits</h5>
            <p className="text-xs text-white/80">{result?.kabbalah?.positiveTraits ?? '—'}</p>
          </div>
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1"><Eye className="w-3 h-3" /> Areas to Watch</h5>
            <p className="text-xs text-white/80">{result?.kabbalah?.negativeTraits ?? '—'}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);


const ProPanel = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
    {/* Vedic */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      {/* subtle blue halo (ambient glow) */}
      <div className="absolute -inset-1 rounded-xl pointer-events-none opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-90"
           style={{ background: 'linear-gradient(90deg, rgba(59,130,246,0.08), rgba(99,102,241,0.04))' }} />

      <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
          <div className="relative p-2 rounded-lg bg-gradient-to-br from-yellow-500/20 to-orange-600/20">
            {/* small blue inner accent behind icon */}
            <div className="absolute -inset-1 rounded-md -z-10 opacity-30" style={{ background: 'radial-gradient(circle at 20% 20%, rgba(59,130,246,0.08), transparent 40%)' }} />
            <Lightbulb className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <div className="text-white">Vedic System</div>
            <div className="text-xs font-normal text-white/60">Vedic (Adapted)</div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Root Number</div>
            <div className={`text-2xl font-medium text-white ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.vedic?.root ?? '—'}
            </div>
          </div>
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Compound</div>
            <div className={`text-xl font-medium text-white ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.vedic?.compound ?? '—'}
            </div>
          </div>
        </div>

        <div className="text-center p-3 glass-strong rounded-lg">
          <h4 className={`text-lg font-medium gradient-text-primary ${!isPro ? 'blur-sm' : ''}`}>
            "{!isPro ? 'XXXXXX' : (result as any)?.vedic?.codeword ?? '—'}"
          </h4>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient((result as any)?.vedic?.wealth ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon((result as any)?.vedic?.wealth ?? 0)}
              <span className="text-xs font-medium text-white">Wealth Potential</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor((result as any)?.vedic?.wealth ?? 0)} ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.vedic?.wealth ?? 0}%
            </div>
          </div>

          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient((result as any)?.vedic?.auspicious ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon((result as any)?.vedic?.auspicious ?? 0)}
              <span className="text-xs font-medium text-white">Auspiciousness</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor((result as any)?.vedic?.auspicious ?? 0)} ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.vedic?.auspicious ?? 0}%
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Positive Traits
            </h5>
            <p className={`text-xs text-white/80 ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'Upgrade for full details...' : (result as any)?.vedic?.positiveTraits ?? '—'}
            </p>
          </div>

          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1">
              <Eye className="w-3 h-3" /> Areas to Watch
            </h5>
            <p className={`text-xs text-white/80 ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'Upgrade for full details...' : (result as any)?.vedic?.negativeTraits ?? '—'}
            </p>
          </div>
        </div>
      </CardContent>


    </Card>

    {/* Chinese */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      {/* blue halo */}
      <div className="absolute -inset-1 rounded-xl pointer-events-none opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-90"
           style={{ background: 'linear-gradient(90deg, rgba(59,130,246,0.07), rgba(37,99,235,0.03))' }} />

      <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
          <div className="relative p-2 rounded-lg bg-gradient-to-br from-red-500/20 to-pink-600/20">
            {/* cool-blue rim behind the icon to tie into the new blue effect */}
            <div className="absolute -inset-1 rounded-md -z-10 opacity-30" style={{ background: 'radial-gradient(circle at 30% 30%, rgba(59,130,246,0.06), transparent 40%)' }} />
            <Flame className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="text-white">Chinese System</div>
            <div className="text-xs font-normal text-white/60">Lo-Shu Style (Adapted)</div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Root Number</div>
            <div className={`text-2xl font-medium text-white ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.chinese?.root ?? '—'}
            </div>
          </div>

          <div className="text-center p-3 glass-card rounded-lg">
            <div className="text-xs text-white/60 mb-1">Compound</div>
            <div className={`text-xl font-medium text-white ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.chinese?.compound ?? '—'}
            </div>
          </div>
        </div>

        <div className="text-center p-3 glass-strong rounded-lg">
          <h4 className={`text-lg font-medium gradient-text-primary ${!isPro ? 'blur-sm' : ''}`}>
            "{!isPro ? 'XXXXXX' : (result as any)?.chinese?.codeword ?? '—'}"
          </h4>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient((result as any)?.chinese?.wealth ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon((result as any)?.chinese?.wealth ?? 0)}
              <span className="text-xs font-medium text-white">Wealth Potential</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor((result as any)?.chinese?.wealth ?? 0)} ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.chinese?.wealth ?? 0}%
            </div>
          </div>

          <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient((result as any)?.chinese?.auspicious ?? 0)}`}>
            <div className="flex items-center gap-1 mb-1">
              {getScoreIcon((result as any)?.chinese?.auspicious ?? 0)}
              <span className="text-xs font-medium text-white">Auspiciousness</span>
            </div>
            <div className={`text-xl font-medium ${getScoreColor((result as any)?.chinese?.auspicious ?? 0)} ${!isPro ? 'blur-sm' : ''}`}>
              {!isPro ? 'XX' : (result as any)?.chinese?.auspicious ?? 0}%
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Positive Traits</h5>
            <p className={`text-xs text-white/80 ${!isPro ? 'blur-sm' : ''}`}>{!isPro ? 'Upgrade for full details...' : (result as any)?.chinese?.positiveTraits ?? '—'}</p>
          </div>
          <div className="p-3 glass-card rounded-lg">
            <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1"><Eye className="w-3 h-3" /> Areas to Watch</h5>
            <p className={`text-xs text-white/80 ${!isPro ? 'blur-sm' : ''}`}>{!isPro ? 'Upgrade for full details...' : (result as any)?.chinese?.negativeTraits ?? '—'}</p>
          </div>
        </div>
      </CardContent>


    </Card>
  </div>
);


  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col items-center justify-center mb-4">
        <div className="relative flex items-center justify-center mb-2">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-2xl opacity-60" />
          <div className="relative p-3 rounded-full glass-strong border border-white/10">
            <Infinity className="w-9 h-9 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-normal gradient-text-cosmic text-center">NUMERO</h1>
        <p className="text-white/70 mt-1 text-center">Analysis for <span className="text-white font-medium">"{inputText}"</span></p>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => handleTabClick('free')}
          className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab === 'free' ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}`}
        >
          Free
        </button>

        <button
          onClick={() => handleTabClick('pro')}
          className={`px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2
            ${activeTab === 'pro' ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}
            ${!isPro ? 'opacity-80' : ''}`}
          title={!isPro ? 'Pro locked — upgrade to access' : 'Pro'}
        >
          {/* <Crown className="w-4 h-4" /> */}
          {!isPro && <Lock className="w-4 h-4 opacity-80" />}
          Pro
        </button>
      </div>

      {/* Panels */}
      <div className="pt-4">
        {activeTab === 'free' && <FreePanel />}
        {activeTab === 'pro' && <ProPanel />}
      </div>

      {/* Summary card (keeps existing summary) */}
      <Card className="card-cosmic hover-lift relative overflow-hidden animate-scale-in" style={{ animationDelay: '0.3s' }}>
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-pink-500/5" />
        <CardHeader className="text-center pb-6 relative z-10">
          <CardTitle className="text-2xl font-normal gradient-text-cosmic mb-2">Overall Numerological Profile</CardTitle>
          <p className="text-sm text-white/70">Comprehensive analysis across systems</p>
        </CardHeader>

        <CardContent className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-center">
            <div className="space-y-3">
              <div className="p-4 glass-strong rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2"><TrendingUp className="w-4 h-4 text-green-400" /><h4 className="text-sm font-medium text-white">Wealth Potential</h4></div>
                <div className={`text-2xl font-medium ${getScoreColor(avgWealth)} mb-1`}>{avgWealth}%</div>
                <div className="text-xs text-white/60">Average across systems</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 glass-strong rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2"><Star className="w-4 h-4 text-yellow-400" /><h4 className="text-sm font-medium text-white">Auspiciousness</h4></div>
                <div className={`text-2xl font-medium ${getScoreColor(avgAuspicious)} mb-1`}>{avgAuspicious}%</div>
                <div className="text-xs text-white/60">Average across systems</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 glass-strong rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2"><Target className="w-4 h-4 text-blue-400" /><h4 className="text-sm font-medium text-white">Overall Score</h4></div>
                <div className={`text-2xl font-medium ${getScoreColor(overallScore)} mb-1`}>{overallScore}%</div>
                <div className="text-xs text-white/60">Combined rating</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className={`p-4 glass-strong rounded-xl ${recommendation.bg} border-2 border-white/10`}>
                <div className="flex items-center justify-center gap-1 mb-2"><Compass className="w-4 h-4 text-purple-400" /><h4 className="text-sm font-medium text-white">Recommendation</h4></div>
                <div className={`text-sm font-medium ${recommendation.color} mb-1`}>{recommendation.text}</div>
                <div className="text-xs text-white/60">Final assessment</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
