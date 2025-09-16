'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AnalysisResults } from '@/components/AnalysisResults';
import { AnalysisResult } from '@/lib/numerology';
import { analyzeNumerologyAPI } from '@/lib/numerology-api';
import {
  Sparkles,
  Search,
  Calendar,
  Stars,
  Zap,
  Heart,
  Brain,
  Infinity,
  Atom,
  Crown,
  Wand2,
  TrendingUp,
  DollarSign,
  Shield,
} from 'lucide-react';

export default function Home() {
  const [inputText, setInputText] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;

    setIsAnalyzing(true);
    setHasSearched(true);

    try {
      // Call the API endpoint
      const apiResponse = await analyzeNumerologyAPI({ name: inputText.trim() });

      if (apiResponse.success && apiResponse.data) {
        setResult(apiResponse.data.result);
        console.log(apiResponse.data.result)
      } else {
        console.error('API Error:', apiResponse.error);
        // You could show an error message to the user here
        alert(`Analysis failed: ${apiResponse.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Analysis Error:', error);
      alert('Failed to analyze. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setInputText('');
    setDateOfBirth('');
    setHasSearched(false);
  };

  if (!mounted) return null;

  return (
    <div
      className='min-h-screen relative overflow-hidden'
      style={{
        background:
          'radial-gradient(ellipse at top, rgba(120, 119, 198, 0.15) 0%, transparent 50%), radial-gradient(ellipse at bottom, rgba(255, 119, 198, 0.15) 0%, transparent 50%), linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      }}
    >
      {/* Enhanced Background Effects */}
      <div className='absolute inset-0'>
        {/* Floating Orbs */}
        <div className='absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-float' />
        <div
          className='absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl animate-float'
          style={{ animationDelay: '2s' }}
        />
        <div
          className='absolute top-1/2 left-1/4 w-64 h-64 bg-gradient-to-r from-indigo-500/15 to-purple-500/15 rounded-full blur-3xl animate-float'
          style={{ animationDelay: '4s' }}
        />

        {/* Grid Pattern */}
        <div
          className='absolute inset-0 opacity-[0.02]'
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)',
            backgroundSize: '50px 50px',
          }}
        />

        {/* Gradient Overlay */}
        <div className='absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent' />
      </div>

      <div className='relative z-10 container mx-auto px-4 py-8'>
        {/* Search Bar - Slides to top when hasSearched is true */}
        <div
          className={`transition-all duration-700 ease-in-out ${
            hasSearched
              ? 'fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-4xl px-4'
              : 'min-h-screen flex flex-col items-center justify-center'
          }`}
        >
          {!hasSearched && (
            /* Hero Section - Only show when not searched */
            <div className='text-center space-y-8 animate-slide-up mb-16'>
              <div className='relative'>
                {/* Glowing Icon */}
                <div className='relative inline-flex items-center justify-center mb-8'>
                  <div className='absolute inset-0 animate-pulse-glow rounded-full' />
                  <div className='relative p-6 rounded-full glass-strong hover:scale-110 transition-transform duration-300'>
                    <Infinity className='w-12 h-12 text-white animate-float' />
                  </div>
                </div>

                {/* Main Title */}
                <h1 className='text-8xl font-normal gradient-text-cosmic mb-6 text-shadow animate-shimmer'>
                  NUMERO
                </h1>

                {/* Marketing Copy */}
                <div className='space-y-4'>
                  <p className='text-3xl font-light text-white/90 max-w-4xl mx-auto leading-relaxed'>
                    Discover the{' '}
                    <span className='gradient-text-purple'>Auspiciousness</span>{' '}
                    and{' '}
                    <span className='gradient-text-gold'>Wealth Potential</span>{' '}
                    of Any Name
                  </p>
                  <p className='text-xl text-white/70 max-w-3xl mx-auto'>
                    Analyze the mystical power hidden within person or brand
                    names using ancient numerological wisdom
                  </p>
                  <div className='flex items-center justify-center gap-8 text-white/60 text-lg mt-8'>
                    <div className='flex items-center gap-2'>
                      <TrendingUp className='w-5 h-5 text-green-400' />
                      <span>Wealth Analysis</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Shield className='w-5 h-5 text-blue-400' />
                      <span>Auspiciousness Level</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Crown className='w-5 h-5 text-yellow-400' />
                      <span>Master Numbers</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Giant Search Interface */}
          <div
            className={`w-full transition-all duration-500 ${
              hasSearched ? 'max-w-4xl' : 'max-w-5xl'
            }`}
          >
            <Card className='card-cosmic hover-lift border-gradient'>
              <CardContent
                className={`transition-all duration-500 ${
                  hasSearched ? 'p-6' : 'p-12'
                }`}
              >
                <div className='space-y-6'>
                  {/* Giant Search Bar */}
                  <div className='relative'>
                    <div className='absolute inset-y-0 left-6 flex items-center pointer-events-none'>
                      <Search className='w-8 h-8 text-white/40' />
                    </div>
                    <Input
                      type='text'
                      placeholder='Enter any name to analyze its auspiciousness and wealth potential...'
                      value={inputText}
                      onChange={e => setInputText(e.target.value)}
                      className={`transition-all duration-500 input-cosmic text-white placeholder:text-white/40 font-medium ${
                        hasSearched
                          ? 'h-16 text-xl pl-16 pr-6'
                          : 'h-20 text-2xl pl-16 pr-6'
                      }`}
                      onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                    />
                  </div>

                  {/* Analyze Button */}
                  <div className="w-full">
                    <Button
                      onClick={handleAnalyze}
                      disabled={!inputText.trim() || isAnalyzing}
                      className='w-full h-14 btn-cosmic text-lg font-medium hover-glow disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      {isAnalyzing ? (
                        <div className='flex items-center gap-3'>
                          <div className='w-5 h-5 spinner' />
                          <span>Analyzing...</span>
                        </div>
                      ) : (
                        <div className='flex items-center gap-3'>
                          <Zap className='w-5 h-5' />
                          <span>Analyze Name Power</span>
                          <Sparkles className='w-5 h-5' />
                        </div>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features Grid - Only show when not searched */}
        {!hasSearched && (
  <div
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl animate-slide-up mt-24 mx-auto"
    style={{ animationDelay: '0.6s' }}
  >
    {/* Chaldean */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardContent className="p-8 text-center relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
          <Brain className="w-8 h-8 text-purple-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3">Chaldean System</h3>
        <p className="text-white/70 leading-relaxed">
          Ancient Babylonian numerology with profound compound number meanings and mystical insights
        </p>
      </CardContent>
    </Card>

    {/* Pythagorean */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardContent className="p-8 text-center relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
          <Stars className="w-8 h-8 text-blue-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3">Pythagorean System</h3>
        <p className="text-white/70 leading-relaxed">
          Classical Western numerology featuring master numbers and divine mathematical principles
        </p>
      </CardContent>
    </Card>

    {/* Kabbalah */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardContent className="p-8 text-center relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-pink-500/20 to-pink-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
          <Heart className="w-8 h-8 text-pink-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3">Kabbalah System</h3>
        <p className="text-white/70 leading-relaxed">
          Sacred Jewish mystical tradition revealing spiritual essence and divine connections
        </p>
      </CardContent>
    </Card>

    {/* Vedic */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardContent className="p-8 text-center relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
          <Crown className="w-8 h-8 text-emerald-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3">Vedic System</h3>
        <p className="text-white/70 leading-relaxed">
          Ancient Indian numerology focusing on planetary influence, karma, and element balance
        </p>
      </CardContent>
    </Card>

    {/* Chinese */}
    <Card className="card-cosmic hover-lift group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardContent className="p-8 text-center relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
          <Shield className="w-8 h-8 text-yellow-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3">Chinese System</h3>
        <p className="text-white/70 leading-relaxed">
          Lo-Shu grid numerology with lucky numbers and Feng Shui guidance
        </p>
      </CardContent>
    </Card>
  </div>
)}


        {/* Results Section - Shows below when hasSearched is true */}
        {result && hasSearched && (
          <div className='mt-32 space-y-8 animate-slide-up'>
            {/* Home Button */}
            <div className='flex justify-center'>
              <button
                onClick={handleReset}
                className='flex items-center justify-center gap-2 glass-card hover-lift border-white/20 hover:border-white/40 text-white px-6 py-3 rounded-full transition-all duration-300 hover:scale-105'
              >
                <Infinity className='w-5 h-5' />
                <span className='text-lg'>NUMERO</span>
              </button>
            </div>

            {/* Results */}
            <AnalysisResults
              result={result}
              inputText={inputText}
              analysisType='brand'
            />
          </div>
        )}
      </div>
    </div>
  );
}
