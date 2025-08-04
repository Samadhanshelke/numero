"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AnalysisResult } from "@/lib/numerology"
import { TrendingUp, Star, Heart, Brain, Crown, Gem, Zap, Award, Sparkles, Eye, Target, Compass, AlertTriangle, Lightbulb, Shield, Flame, Infinity } from "lucide-react"

interface AnalysisResultsProps {
  result: AnalysisResult
  inputText: string
  analysisType: string
}

export function AnalysisResults({ result, inputText, analysisType }: AnalysisResultsProps) {
  // Remove animation classes
  const animationClass = '';
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-400"
    if (score >= 80) return "text-green-400"
    if (score >= 70) return "text-lime-400"
    if (score >= 60) return "text-yellow-400"
    if (score >= 50) return "text-orange-400"
    if (score >= 40) return "text-red-400"
    return "text-red-500"
  }

  const getScoreGradient = (score: number) => {
    if (score >= 90) return "from-emerald-500/20 to-green-500/20 border-emerald-400/30"
    if (score >= 80) return "from-green-500/20 to-lime-500/20 border-green-400/30"
    if (score >= 70) return "from-lime-500/20 to-yellow-500/20 border-lime-400/30"
    if (score >= 60) return "from-yellow-500/20 to-orange-500/20 border-yellow-400/30"
    if (score >= 50) return "from-orange-500/20 to-red-500/20 border-orange-400/30"
    if (score >= 40) return "from-red-500/20 to-pink-500/20 border-red-400/30"
    return "from-red-600/20 to-red-700/20 border-red-500/30"
  }

  const getScoreIcon = (score: number) => {
    if (score >= 90) return <Crown className="w-4 h-4" />
    if (score >= 80) return <Award className="w-4 h-4" />
    if (score >= 70) return <Gem className="w-4 h-4" />
    if (score >= 60) return <Star className="w-4 h-4" />
    if (score >= 50) return <Zap className="w-4 h-4" />
    return <TrendingUp className="w-4 h-4" />
  }

  const getRecommendationText = (avgScore: number) => {
    if (avgScore >= 85) return { text: "✨ Exceptionally Powerful", color: "text-emerald-400", bg: "bg-emerald-500/10" }
    if (avgScore >= 75) return { text: "🌟 Highly Recommended", color: "text-green-400", bg: "bg-green-500/10" }
    if (avgScore >= 65) return { text: "⚡ Very Good Choice", color: "text-lime-400", bg: "bg-lime-500/10" }
    if (avgScore >= 55) return { text: "💫 Good Potential", color: "text-yellow-400", bg: "bg-yellow-500/10" }
    if (avgScore >= 45) return { text: "⚠️ Consider Carefully", color: "text-orange-400", bg: "bg-orange-500/10" }
    return { text: "🔍 Explore Alternatives", color: "text-red-400", bg: "bg-red-500/10" }
  }

  const avgWealth = Math.round((result.chaldean.wealth + result.pythagorean.wealth + result.kabbalah.wealth) / 3)
  const avgAuspicious = Math.round((result.chaldean.auspicious + result.pythagorean.auspicious + result.kabbalah.auspicious) / 3)
  const overallScore = Math.round((avgWealth + avgAuspicious) / 2)
  const recommendation = getRecommendationText(overallScore)

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* New Header with Numero Logo */}
      <div className="flex flex-col items-center justify-center mb-8">
        <div className="relative flex items-center justify-center mb-4">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-2xl opacity-70" />
          <div className="relative p-4 rounded-full glass-strong border border-white/10">
            <Infinity className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-normal gradient-text-cosmic text-center">
          NUMERO
        </h1>
        <p className="text-white/70 mt-2 text-center">
          Analysis for <span className="text-white font-medium">"{inputText}"</span>
        </p>
      </div>

      {/* Systems Analysis Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Chaldean System */}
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
          
          <CardContent className="space-y-6 relative z-10">
            {/* Numbers Display */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 glass-card rounded-lg">
                <div className="text-xs text-white/60 mb-1">Root Number</div>
                <div className="text-2xl font-medium text-white">{result.chaldean.root}</div>
              </div>
              <div className="text-center p-3 glass-card rounded-lg">
                <div className="text-xs text-white/60 mb-1">Compound</div>
                <div className="text-xl font-medium text-white">{result.chaldean.compound}</div>
              </div>
            </div>
            
            {/* Codeword */}
            <div className="text-center p-4 glass-strong rounded-lg">
              <h4 className="text-lg font-medium gradient-text-primary">
                "{result.chaldean.codeword}"
              </h4>
            </div>
            
            {/* Scores */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result.chaldean.wealth)}`}>
                <div className="flex items-center gap-1 mb-1">
                  {getScoreIcon(result.chaldean.wealth)}
                  <span className="text-xs font-medium text-white">Wealth Potential</span>
                </div>
                <div className={`text-xl font-medium ${getScoreColor(result.chaldean.wealth)}`}>
                  {result.chaldean.wealth}%
                </div>
              </div>
              <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result.chaldean.auspicious)}`}>
                <div className="flex items-center gap-1 mb-1">
                  {getScoreIcon(result.chaldean.auspicious)}
                  <span className="text-xs font-medium text-white">Auspiciousness</span>
                </div>
                <div className={`text-xl font-medium ${getScoreColor(result.chaldean.auspicious)}`}>
                  {result.chaldean.auspicious}%
                </div>
              </div>
            </div>

            {/* Traits */}
            <div className="space-y-3">
              <div className="p-3 glass-card rounded-lg">
                <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Positive Traits
                </h5>
                <p className="text-xs text-white/80">{result.chaldean.positiveTraits}</p>
              </div>
              <div className="p-3 glass-card rounded-lg">
                <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  Areas to Watch
                </h5>
                <p className="text-xs text-white/80">{result.chaldean.negativeTraits}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pythagorean System */}
        <Card className="card-cosmic hover-lift group relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="pb-4 relative z-10">
            <CardTitle className="flex items-center gap-2 text-lg font-medium">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-600/20">
                <Star className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="text-white flex items-center gap-2">
                  Pythagorean System
                  {result.pythagorean.isMaster && (
                    <span className="text-xs bg-gradient-to-r from-yellow-400 to-orange-400 text-black px-2 py-1 rounded-full font-medium animate-pulse flex items-center gap-1">
                      <Crown className="w-3 h-3" />
                      MASTER
                    </span>
                  )}
                  {result.pythagorean.isKarmicDebt && (
                    <span className="text-xs bg-gradient-to-r from-red-500 to-orange-500 text-white px-2 py-1 rounded-full font-medium animate-pulse flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      KARMIC
                    </span>
                  )}
                </div>
                <div className="text-xs font-normal text-white/60">Classical Western Numerology</div>
              </div>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6 relative z-10">
            {/* Numbers Display */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 glass-card rounded-lg">
                <div className="text-xs text-white/60 mb-1">Root Number</div>
                <div className="text-2xl font-black text-white">{result.pythagorean.root}</div>
              </div>
              <div className="text-center p-3 glass-card rounded-lg">
                <div className="text-xs text-white/60 mb-1">Compound</div>
                <div className="text-xl font-bold text-white">{result.pythagorean.compound}</div>
              </div>
            </div>
            
            {/* Codeword & Special Info */}
            <div className="text-center p-4 glass-strong rounded-lg">
              <h4 className="text-lg font-medium gradient-text-primary">
                "{result.pythagorean.codeword}"
              </h4>
              {result.pythagorean.isMaster && (
                <div className="mt-2 p-3 bg-gradient-to-r from-yellow-400/10 to-orange-400/10 rounded-lg border border-yellow-400/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    <p className="text-sm font-medium text-yellow-400">{result.pythagorean.masterTitle}</p>
                  </div>
                  <p className="text-xs text-white/80">{result.pythagorean.masterDescription}</p>
                </div>
              )}
              {result.pythagorean.isKarmicDebt && (
                <div className="mt-2 p-3 bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-lg border border-red-400/20">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <p className="text-sm font-medium text-red-400">{result.pythagorean.karmicDebtTitle}</p>
                  </div>
                  <p className="text-xs text-white/80">{result.pythagorean.karmicDebtDescription}</p>
                </div>
              )}
            </div>
            
            {/* Scores */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result.pythagorean.wealth)}`}>
                <div className="flex items-center gap-1 mb-1">
                  {getScoreIcon(result.pythagorean.wealth)}
                  <span className="text-xs font-medium text-white">Wealth Potential</span>
                </div>
                <div className={`text-xl font-medium ${getScoreColor(result.pythagorean.wealth)}`}>
                  {result.pythagorean.wealth}%
                </div>
              </div>
              <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result.pythagorean.auspicious)}`}>
                <div className="flex items-center gap-1 mb-1">
                  {getScoreIcon(result.pythagorean.auspicious)}
                  <span className="text-xs font-medium text-white">Auspiciousness</span>
                </div>
                <div className={`text-xl font-medium ${getScoreColor(result.pythagorean.auspicious)}`}>
                  {result.pythagorean.auspicious}%
                </div>
              </div>
            </div>

            {/* Traits */}
            <div className="space-y-3">
              <div className="p-3 glass-card rounded-lg">
                <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Positive Traits
                </h5>
                <p className="text-xs text-white/80">{result.pythagorean.positiveTraits}</p>
              </div>
              <div className="p-3 glass-card rounded-lg">
                <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  Areas to Watch
                </h5>
                <p className="text-xs text-white/80">{result.pythagorean.negativeTraits}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Kabbalah System */}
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
          
          <CardContent className="space-y-6 relative z-10">
            {/* Numbers Display */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 glass-card rounded-lg">
                <div className="text-xs text-white/60 mb-1">Root Number</div>
                <div className="text-2xl font-medium text-white">{result.kabbalah.root}</div>
              </div>
              <div className="text-center p-3 glass-card rounded-lg">
                <div className="text-xs text-white/60 mb-1">Compound</div>
                <div className="text-xl font-medium text-white">{result.kabbalah.compound}</div>
              </div>
            </div>
            
            {/* Codeword */}
            <div className="text-center p-4 glass-strong rounded-lg">
              <h4 className="text-lg font-medium gradient-text-primary">
                "{result.kabbalah.codeword}"
              </h4>
            </div>
            
            {/* Scores */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result.kabbalah.wealth)}`}>
                <div className="flex items-center gap-1 mb-1">
                  {getScoreIcon(result.kabbalah.wealth)}
                  <span className="text-xs font-medium text-white">Wealth Potential</span>
                </div>
                <div className={`text-xl font-medium ${getScoreColor(result.kabbalah.wealth)}`}>
                  {result.kabbalah.wealth}%
                </div>
              </div>
              <div className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(result.kabbalah.auspicious)}`}>
                <div className="flex items-center gap-1 mb-1">
                  {getScoreIcon(result.kabbalah.auspicious)}
                  <span className="text-xs font-medium text-white">Auspiciousness</span>
                </div>
                <div className={`text-xl font-medium ${getScoreColor(result.kabbalah.auspicious)}`}>
                  {result.kabbalah.auspicious}%
                </div>
              </div>
            </div>

            {/* Traits */}
            <div className="space-y-3">
              <div className="p-3 glass-card rounded-lg">
                <h5 className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Positive Traits
                </h5>
                <p className="text-xs text-white/80">{result.kabbalah.positiveTraits}</p>
              </div>
              <div className="p-3 glass-card rounded-lg">
                <h5 className="text-xs font-medium text-red-400 mb-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  Areas to Watch
                </h5>
                <p className="text-xs text-white/80">{result.kabbalah.negativeTraits}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Summary Card */}
      <Card className="card-cosmic hover-lift relative overflow-hidden animate-scale-in" style={{animationDelay: '0.3s'}}>
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-pink-500/5" />
        <CardHeader className="text-center pb-6 relative z-10">
          <CardTitle className="text-2xl font-normal gradient-text-cosmic mb-2">
            Overall Numerological Profile
          </CardTitle>
          <p className="text-sm text-white/70">Comprehensive analysis across all three ancient systems</p>
        </CardHeader>
        
        <CardContent className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-center">
            <div className="space-y-3">
              <div className="p-4 glass-strong rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <h4 className="text-sm font-medium text-white">Wealth Potential</h4>
                </div>
                <div className={`text-2xl font-medium ${getScoreColor(avgWealth)} mb-1`}>
                  {avgWealth}%
                </div>
                <div className="text-xs text-white/60">Average across systems</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="p-4 glass-strong rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <h4 className="text-sm font-medium text-white">Auspiciousness</h4>
                </div>
                <div className={`text-2xl font-medium ${getScoreColor(avgAuspicious)} mb-1`}>
                  {avgAuspicious}%
                </div>
                <div className="text-xs text-white/60">Average across systems</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="p-4 glass-strong rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2">
                  <Target className="w-4 h-4 text-blue-400" />
                  <h4 className="text-sm font-medium text-white">Overall Score</h4>
                </div>
                <div className={`text-2xl font-medium ${getScoreColor(overallScore)} mb-1`}>
                  {overallScore}%
                </div>
                <div className="text-xs text-white/60">Combined rating</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className={`p-4 glass-strong rounded-xl ${recommendation.bg} border-2 border-white/10`}>
                <div className="flex items-center justify-center gap-1 mb-2">
                  <Compass className="w-4 h-4 text-purple-400" />
                  <h4 className="text-sm font-medium text-white">Recommendation</h4>
                </div>
                <div className={`text-sm font-medium ${recommendation.color} mb-1`}>
                  {recommendation.text}
                </div>
                <div className="text-xs text-white/60">Final assessment</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
