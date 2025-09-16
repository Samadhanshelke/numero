'use client';
import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Search,
  Brain,
  Sparkles,
  Eye,
  Heart,
  MarsStroke,
  Map as MapIcon,
  Sun,
  Moon,
  Activity,
  TrendingUp,
  Star,
  Crown,
  Gem,
  Zap,
  Award,
} from 'lucide-react';
import { analyzeNumerologyAPI } from '@/lib/numerology-api';
import { InfoTooltip } from '@/components/InfoTooltip';

export default function SimpleChaldeanPanel({
  inputText,
  onBack,
}: {
  inputText?: string;
  onBack?: () => void;
}) {
  // Keep original 'query' for backwards compatibility with rest of UI that expects a single value
  const [query, setQuery] = useState(inputText ?? '');
  // New separate fields
  const [nameQuery, setNameQuery] = useState<string>('');
  const [dobQuery, setDobQuery] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [chaldean, setChaldean] = useState<any | null>(null);
  const [practical, setPractical] = useState<any | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [inputType, setInputType] = useState<'name' | 'dob' | null>(null);
  // near your other useState declarations
  const [partnerName, setPartnerName] = useState<string>('');
  const [partnerDob, setPartnerDob] = useState<string>('');
  const [partnerDestiny, setPartnerDestiny] = useState<number | string>('');
  const [partnerAnalysisLoading, setPartnerAnalysisLoading] = useState(false);
  // (you already have partnerRoot state in your file; if not, add:)
  // const [partnerRoot, setPartnerRoot] = useState<number | ''>('');

  // suggestions
  const [suggestions, setSuggestions] = useState<
    { name: string; ch: any | null; score: number }[]
  >([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);

  // compatibility partner root input
  const [partnerRoot, setPartnerRoot] = useState<number | ''>('');

  useEffect(() => {
    if (inputText) {
      setQuery(inputText);
      const type = detectType(inputText);
      setInputType(type);
      if (type === 'name') setNameQuery(inputText);
      if (type === 'dob') setDobQuery(inputText);
    }
  }, [inputText]);

  // helper utilities (same as previous)
  const reduceNumber = (n: number) => {
    let v = Math.abs(Math.floor(n));
    while (v > 9 && v !== 11 && v !== 22) {
      v = String(v)
        .split('')
        .reduce((s, d) => s + Number(d), 0);
    }
    return v;
  };
  const sumDigitsOfString = (s: string) =>
    s
      .replace(/\D/g, '')
      .split('')
      .reduce((sum, ch) => sum + Number(ch || 0), 0);

  const parseDOB = (text: string) => {
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    const slashes = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/;
    const digits6or8 = /^\d{6,8}$/;
    if (iso.test(text)) {
      const [y, m, d] = text.split('-').map(Number);
      return { day: d, month: m, year: y };
    }
    if (slashes.test(text)) {
      const [d, m, yRaw] = text.split('/').map(Number);
      const y = yRaw < 100 ? (yRaw > 20 ? 1900 + yRaw : 2000 + yRaw) : yRaw;
      return { day: d, month: m, year: y };
    }
    if (digits6or8.test(text)) {
      if (text.length === 6) {
        const d = Number(text.slice(0, 2));
        const m = Number(text.slice(2, 4));
        const yRaw = Number(text.slice(4, 6));
        const y = yRaw > 20 ? 1900 + yRaw : 2000 + yRaw;
        return { day: d, month: m, year: y };
      } else {
        const d = Number(text.slice(0, 2));
        const m = Number(text.slice(2, 4));
        const y = Number(text.slice(4));
        return { day: d, month: m, year: y };
      }
    }
    return null;
  };

  const detectType = (text: string) => {
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    const slashes = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/;
    if (iso.test(text) || slashes.test(text)) return 'dob';
    if (/^\d{6,8}$/.test(text)) return 'dob';
    return 'name';
  };

  // Planetary / gemstone mapping
  const planetaryMap: Record<
    number,
    { planet: string; traits: string; gemstone?: string; color?: string }
  > = {
    1: {
      planet: 'Sun',
      traits: 'Leadership, innovation, ambition, ego, self-reliance.',
      gemstone: 'Ruby',
      color: 'Gold / Orange',
    },
    2: {
      planet: 'Moon',
      traits: 'Intuition, emotions, sensitivity, adaptability, diplomacy.',
      gemstone: 'Pearl',
      color: 'Silver / White',
    },
    3: {
      planet: 'Jupiter',
      traits: 'Expansion, optimism, creativity, communication, prosperity.',
      gemstone: 'Yellow Sapphire',
      color: 'Yellow',
    },
    4: {
      planet: 'Uranus (Rahu)',
      traits: 'Sudden change, revolution, instability, genius, disruption.',
      gemstone: 'Gomed (Hessonite)',
      color: 'Smoky / Dark',
    },
    5: {
      planet: 'Mercury',
      traits: 'Communication, versatility, intellect, freedom.',
      gemstone: 'Emerald',
      color: 'Green',
    },
    6: {
      planet: 'Venus',
      traits: 'Love, harmony, beauty, home, family, responsibility.',
      gemstone: 'Diamond / Opal',
      color: 'Pink / White',
    },
    7: {
      planet: 'Neptune (Ketu)',
      traits: 'Spirituality, mysticism, illusion, introspection, wisdom.',
      gemstone: "Cat's Eye",
      color: 'Indigo / Grey',
    },
    8: {
      planet: 'Saturn',
      traits: 'Discipline, ambition, authority, karma, structure, control.',
      gemstone: 'Blue Sapphire',
      color: 'Dark Blue / Black',
    },
    9: {
      planet: 'Moon (Mystic)',
      traits: 'Completion & humanitarian energy (mystic moon association).',
      gemstone: 'Pearl',
      color: 'Silver / White',
    },
  };

  const rulingPlanetFor = (n: number | string) => {
    if (typeof n !== 'number') return { name: '—', Icon: Sun };
    const map: Record<
      number,
      { name: string; Icon: React.ComponentType<any> }
    > = {
      1: { name: 'Sun', Icon: Sun },
      2: { name: 'Moon', Icon: Moon },
      3: { name: 'Jupiter', Icon: Activity },
      4: { name: 'Uranus (Rahu)', Icon: MapIcon },
      5: { name: 'Mercury', Icon: Sparkles },
      6: { name: 'Venus', Icon: Heart },
      7: { name: 'Neptune (Ketu)', Icon: MarsStroke },
      8: { name: 'Saturn', Icon: Eye },
      9: { name: 'Moon (Mystic)', Icon: Moon },
    };
    return map[n] ?? { name: '—', Icon: Sun };
  };

  // Defensive getters
  const root = chaldean?.root ?? chaldean?.rootNumber ?? '—';
  const destiny = chaldean?.destiny ?? chaldean?.destinyNumber ?? '—';
  const compound = chaldean?.compound ?? chaldean?.compoundNumber ?? '—';
  const soul = chaldean?.soul ?? chaldean?.soulNumber ?? '—';
  const personality =
    chaldean?.personality ?? chaldean?.personalityNumber ?? '—';
  const lifePath = practical?.personalYear ?? chaldean?.lifePath ?? '—';

  const codeword = chaldean?.codeword ?? '—';
  const positiveTraits = chaldean?.positiveTraits ?? '—';
  const negativeTraits = chaldean?.negativeTraits ?? '—';
  const wealthScore =
    typeof chaldean?.wealth === 'number' ? chaldean.wealth : 0;
  const auspiciousScore =
    typeof chaldean?.auspicious === 'number' ? chaldean.auspicious : 0;

  // Lucky numbers prefer chaldean.luckyNumbers -> practical summary -> chaldean.lucky
  let lucky: (number | string)[] = [];
  if (Array.isArray(chaldean?.luckyNumbers) && chaldean.luckyNumbers.length) {
    lucky = chaldean.luckyNumbers;
  } else if (
    Array.isArray(practical?.luckyNumbersSummary?.chaldean) &&
    practical.luckyNumbersSummary.chaldean.length
  ) {
    lucky = practical.luckyNumbersSummary.chaldean;
  } else if (Array.isArray(chaldean?.lucky) && chaldean.lucky.length) {
    lucky = chaldean.lucky;
  }
  lucky = lucky.map(v =>
    typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v
  );

  // small meaning helper
  const shortMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const meanings: Record<number, string> = {
      1: `${label}: The Leader — independence, initiative, pioneering.`,
      2: `${label}: The Harmonizer — cooperation, sensitivity, diplomacy.`,
      3: `${label}: The Communicator — creativity, charm, sociability.`,
      4: `${label}: The Builder — stability, discipline, practicality.`,
      5: `${label}: The Adventurer — freedom, adaptability, change.`,
      6: `${label}: The Nurturer — responsibility, care, service.`,
      7: `${label}: The Mystic — introspection, study, wisdom.`,
      8: `${label}: The Executive — power, authority, material success.`,
      9: `${label}: The Humanitarian — compassion, completion, service.`,
    };
    return meanings[n] ?? '—';
  };
  const destinyShortMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const meanings: Record<number, string> = {
      1: ` Natural leaders. They manage and encourage people, become popular in social and work circles, and often head teams or organisations. People with this destiny number combine mind and body well, take farsighted decisions, enjoy unexpected monetary gains, and are patient, organised and persistent. This number often denotes worldly accomplishments, a taste for luxury and a royal lifestyle; if spiritually inclined they can become powerful spiritual leaders. They seek logic, are prompt in decision-making, are intellectually attractive, and help others grow. The Sun is associated with this number; commitment and punctuality amplify its benefits. Periods when the Sun is weak (for example October–December) may bring setbacks that build resilience and patience.`,
      2: `Ruled by the Moon. Emotional, family-oriented and sensitive, people with this destiny number value domestic life and treat others as they wish to be treated. They are peace-loving, mannerly, and often artistic — good performers, painters, actors, singers or hosts. They can experience emotional swings and occasional missed opportunities; they excel as doctors, therapists, counselors and healers. Men with this number often attract supportive women; women tend to be attractive, devoted, and resilient but may be overemotional at times. Past the age of 35 many develop interest in occult or religious studies. Acknowledging and respecting emotions is a key to success for those with this number.`,
      3: `Ruled by Jupiter. Represents knowledge, teaching and value addition. People with this number stand out in groups, love acquiring and sharing knowledge, and are creative, intuitive and good storytellers. They often shine at advising others and may love to travel. This number brings hard work and high stress at times, but also the stamina to endure it. Watch for pride, overspending and difficulties in love; channel communication and creativity constructively. Continual value addition in any field leads to growth and rewards.`,
      4: `Ruled by Rahu (shadow planet). Signifies mental power, practicality and intellectual prowess. People with this number are clever, plan ahead, and may be frequently misunderstood, which can limit friendships. Rahu’s influence brings restlessness, change, and occasional disappointment; such people may switch careers seeking fulfillment. Focus and practical planning help, but avoid overreliance on purely intellectual approaches. This number excels when using brain over brawn, maintaining focus, and adapting unconventional ideas carefully.`,
      5: `Ruled by Mercury. Brings resilience, adaptability and rapid idea-generation. People with this number rebound quickly from setbacks, embrace change, and often switch jobs or paths to keep life interesting. They possess business acumen, versatility, and social adaptability; however impulsiveness (gambling, risky fast-money schemes) can be a pitfall if not channelled. Take breaks to manage stress and channel ideas productively. This number has historically produced pioneers and inventors.`,
      6: `Ruled by Venus. Associated with beauty, love, responsibility and service. People with this number are charming, attractive and caring — often placing family and loved ones first. They are dependable, diplomatic, and inclined toward upscale tastes and comfort. Be mindful of indulgence and maintaining savings; adding beauty and superior quality to your work is beneficial. This number often leads to caregiving roles and strong family responsibilities.`,
      7: `Ruled by Ketu (half-planet). Highlights spirituality, intuition, introspection and wisdom. People with this number gain strong psychic/intuition powers, are perceptive, and often get their best ideas in dreams or quiet contemplation. They make excellent healers, researchers, teachers and spiritual workers. They may feel confusion or a tendency to withdraw when stressed — spending quiet time and contemplation amplifies their gifts. This number can bring recognition abroad and a strong inclination toward spiritual or occult pursuits.`,
      8: `Ruled by Saturn. Demanding but rewarding: discipline, endurance and the capacity to perform under pressure. People with this number may face delays, obstacles and hardship before success, yet often achieve positions of authority, wealth or responsibility. There is risk of financial losses, legal issues or relationship strain if things are mismanaged. Caution in legal/financial matters, steady hard work, and spiritual inclination often pay off. This number can lead to property or real-estate gains, sometimes accompanied by disputes.`,
      9: `The Humanitarian / Completion. Compassionate, broad-minded, and service-oriented. People with this number are idealistic, creative and often drawn to charitable, artistic or global work. They are emotionally generous and thrive when contributing to causes larger than themselves.`,
    };
    return meanings[n] ?? '—';
  };

  const soulUrgeMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const meanings: Record<number, string> = {
      1: `Independence and leadership. You want to control your destiny, be proud, choose or become your own boss, and live an inspiring life. You value honesty and loyalty but may struggle to express strong emotions clearly.`,
      2: `Peace, harmony and partnership. You naturally build bridges between people and value friendship, companionship and partnership. You prefer low-pressure environments and both give and receive support.`,
      3: `Expression, joy and being seen. You want to entertain and spread joy, express yourself, and often enjoy being in the limelight because of your knowledge and charisma.`,
      4: `Practicality, stability and service. You aim to be realistic, organized and respected. You seek to build fixed assets early, maintain order, and have an inner desire to serve others systematically.`,
      5: `Adventure and variety. You crave an adventurous, change-filled life and varied emotional experiences. You resist getting stuck in relationships and want to explore many aspects of life.`,
      6: `Family, love and care. Your resources and efforts are focused on family and close friends. You want beauty, to be cherished, and to provide genuine help — your life centers on love, friendship and family.`,
      7: `Spiritual hunger and deep knowledge. You crave deeper understanding and spiritual/intellectual growth. You prefer quiet, avoid loud drama, and yearn for what lies beyond the five senses.`,
      8: `Security, achievement and authority. You crave money, stability and challenges that shape you. You are a keen judge of character, often demanding and hard-working — you supervise, organize and lead from the front.`,
      9: `Idealism and generosity. You want to live an idealistic, compassionate life and share knowledge gained from experience. You give to make the world better and may sometimes appear egoistic despite your generosity.`,
    };
    return meanings[n] ?? '—';
  };

  const personalityMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const m: Record<number, string> = {
      1: `Vibrant, composed leader — competent, courageous, hard to sway.`,
      2: `Warm, friendly, approachable — a gentle, secure presence.`,
      3: `Energetic, charming and witty — uplifting, socially magnetic.`,
      4: `Dependable caretaker — practical, organized, family-focused.`,
      5: `Stimulating and inventive — brings novelty, lively conversation.`,
      6: `Compassionate and fair — calming, supportive, people-first.`,
      7: `Mysterious, studious and independent — wise and respected.`,
      8: `Strong, authoritative and competent — influential, commanding.`,
      9: `Dignified and noble — poised, controlled public image.`,
      11: `Highly perceptive, creative-intellectual — gentle thinker.`,
      22: `Rock-solid, reliable — a trusted business pillar.`,
      33: `Inspiring, just and harmony-driven — selfless leader.`,
    };
    return m[n] ?? '—';
  };

  // Personal Year — short meanings (Chaldean-style)
  const personalYearShortMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const meanings: Record<number, string> = {
      1: `New beginnings — leadership, initiative, fresh starts.`,
      2: `Collaboration — relationships, diplomacy, support.`,
      3: `Growth & expression — creativity, communication, expansion.`,
      4: `Foundation — hard work, stability, planning.`,
      5: `Change & freedom — adventure, opportunity, flexibility.`,
      6: `Responsibility — family, service, domestic matters.`,
      7: `Reflection — study, introspection, spiritual growth.`,
      8: `Power & reward — ambition, authority, material results.`,
      9: `Completion — letting go, humanitarian focus, endings.`,
      11: `Inspiration — spiritual insight, visionary opportunities.`,
      22: `Master building — large-scale achievement, legacy work.`,
      33: `Master healer/teacher — compassion, service at scale.`,
    };
    return meanings[n] ?? '—';
  };

  // Personal Month — short meanings (monthly theme / tactical)
  const personalMonthShortMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const meanings: Record<number, string> = {
      1: `Start & lead — set intentions, begin projects.`,
      2: `Cooperate — negotiate, deepen relationships.`,
      3: `Communicate — promote, create, socialize.`,
      4: `Organize — stabilize, focus on process.`,
      5: `Adapt — travel, experiment, embrace change.`,
      6: `Care — family matters, responsibility, service.`,
      7: `Contemplate — research, rest, inner work.`,
      8: `Execute — pursue goals, financial moves.`,
      9: `Release — finish cycles, give back, simplify.`,
    };
    return meanings[n] ?? '—';
  };

  // Personal Day — short meanings (daily prompt / action)
  const personalDayShortMeaning = (label: string, n: number | string) => {
    if (typeof n !== 'number') return '—';
    const meanings: Record<number, string> = {
      1: `Take initiative — lead, make decisions today.`,
      2: `Be diplomatic — listen, collaborate, support.`,
      3: `Express yourself — communicate, create, enjoy.`,
      4: `Work steadily — attend to details and tasks.`,
      5: `Be flexible — seek variety, adapt quickly.`,
      6: `Tend relationships — nurture, help, repair.`,
      7: `Reflect — study, meditate, withdraw a bit.`,
      8: `Act boldly — pursue authority, money, results.`,
      9: `Serve & close — complete tasks, act compassionately.`,
    };
    return meanings[n] ?? '—';
  };

  // karmic debt check
  const karmicDebts = [13, 14, 16, 19];
  const isKarmicDebt =
    typeof compound === 'number' && karmicDebts.includes(compound);

  // compatibility heuristic
  const compatibilityScore = (a: number | string, b: number | string) => {
    if (typeof a !== 'number' || typeof b !== 'number') return null;
    const diff = Math.abs(a - b);
    const score = Math.max(0, 100 - diff * 12);
    return Math.round(score);
  };


  // scoring helper for chaldean result (wealth + auspicious)
  const chScore = (ch: any | null) => {
    if (!ch) return 0;
    const w = typeof ch.wealth === 'number' ? ch.wealth : 0;
    const a = typeof ch.auspicious === 'number' ? ch.auspicious : 0;
    return w + a;
  };

  /* -----------------------------
     Name suggestions generation
  ----------------------------- */
  const generateCandidatesFromName = (baseName: string) => {
    const clean = baseName.trim();
    const words = clean.split(/\s+/).filter(Boolean);
    const candidates = new Set<string>();

    candidates.add(`${clean}a`);
    candidates.add(`${clean}o`);
    candidates.add(`${clean}y`);
    candidates.add(`${clean}ly`);
    if (words.length >= 2) {
      candidates.add(words.slice().reverse().join(' '));
      candidates.add(
        `${words.map(w => w[0]).join('')} ${words[words.length - 1]}`
      );
      if (words.length >= 3)
        candidates.add(`${words[0]} ${words[1][0]}. ${words[2]}`);
    }
    const vowelVariations = (n: string) => {
      const swaps = [
        { from: 'a', to: 'e' },
        { from: 'a', to: 'o' },
        { from: 'e', to: 'i' },
        { from: 'o', to: 'u' },
      ];
      for (const s of swaps)
        candidates.add(n.replace(new RegExp(s.from, 'ig'), s.to));
    };
    vowelVariations(clean);

    return Array.from(candidates)
      .map(c => c.trim())
      .filter(c => c.length >= 2 && c.length <= 60);
  };

  const generateNameSuggestions = async (
    baseName: string,
    currentCh: any | null,
    topN = 5
  ) => {
    setIsGeneratingSuggestions(true);
    setSuggestions([]);
    try {
      const candidates = generateCandidatesFromName(baseName);
      const seen = new Set<string>();
      const results: { name: string; ch: any | null; score: number }[] = [];
      const currentScore = chScore(currentCh);

      for (const cand of candidates) {
        const normalized = cand.trim();
        if (seen.has(normalized.toLowerCase())) continue;
        seen.add(normalized.toLowerCase());

        try {
          const r = await analyzeNumerologyAPI({ name: normalized });
          if (!r?.success) continue;
          const data = r.data ?? {};
          const res = data.result ?? data;
          const ch =
            res?.chaldean ??
            (res?.root || res?.compound || res?.codeword ? res : null);
          const score = chScore(ch);
          results.push({ name: normalized, ch, score });
        } catch (e) {
          // ignore
        }
      }

      results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
      const better = results.filter(r => r.score > currentScore).slice(0, topN);
      setSuggestions(better);
    } catch (e) {
      console.error('generateNameSuggestions error', e);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  // copy to clipboard
  const copyToClipboard = (text: string) => {
    if (!navigator.clipboard) {
      alert('Clipboard not available');
      return;
    }
    navigator.clipboard.writeText(text).then(() => alert(`Copied "${text}"`));
  };

  // small viz helpers
  const getScoreGradient = (score: number) => {
    if (score >= 90)
      return 'from-emerald-500/20 to-green-500/20 border-emerald-400/30';
    if (score >= 80)
      return 'from-green-500/20 to-lime-500/20 border-green-400/30';
    if (score >= 70)
      return 'from-lime-500/20 to-yellow-500/20 border-lime-400/30';
    if (score >= 60)
      return 'from-yellow-500/20 to-orange-500/20 border-yellow-400/30';
    if (score >= 50)
      return 'from-orange-500/20 to-red-500/20 border-orange-400/30';
    if (score >= 40) return 'from-red-500/20 to-pink-500/20 border-red-400/30';
    return 'from-red-600/20 to-red-700/20 border-red-500/30';
  };
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400';
    if (score >= 80) return 'text-green-400';
    if (score >= 70) return 'text-lime-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 50) return 'text-orange-400';
    if (score >= 40) return 'text-red-400';
    return 'text-red-500';
  };
  const getScoreIcon = (score: number) => {
    if (score >= 90) return <Crown className='w-4 h-4' />;
    if (score >= 80) return <Award className='w-4 h-4' />;
    if (score >= 70) return <Gem className='w-4 h-4' />;
    if (score >= 60) return <Star className='w-4 h-4' />;
    if (score >= 50) return <Zap className='w-4 h-4' />;
    return <TrendingUp className='w-4 h-4' />;
  };

  // Planetary info for UI
  const getPlanetSummaryFor = (n: number | string) => {
    if (typeof n !== 'number') return null;
    return planetaryMap[n] ?? null;
  };
  const userPlanetSummary = getPlanetSummaryFor(
    typeof root === 'number' ? root : Number(root)
  );

  // Pinnacle / Personal / Auspicious helpers (same as previous)
  const calculatePinnaclesAndChallenges = (dobText: string) => {
    const p = parseDOB(dobText);
    if (!p) return null;
    const { day, month, year } = p;
    const p1 = reduceNumber(day + month);
    const p2 = reduceNumber(day + sumDigitsOfString(String(year)));
    const p3 = reduceNumber(month + sumDigitsOfString(String(year)));
    const p4 = reduceNumber(p1 + p2 + p3);
    const c1 = reduceNumber(Math.abs(day - month));
    const c2 = reduceNumber(Math.abs(day - sumDigitsOfString(String(year))));
    const c3 = reduceNumber(Math.abs(month - sumDigitsOfString(String(year))));
    return {
      pinnacles: [p1, p2, p3, p4],
      challenges: [c1, c2, c3],
      birth: { day, month, year },
    };
  };
  const personalYearMonthDay = (dobText: string, forDate = new Date()) => {
    const p = parseDOB(dobText);
    if (!p) return null;
    const { day, month } = p;
    const currentYear = forDate.getFullYear();
    const currentMonth = forDate.getMonth() + 1;
    const currentDay = forDate.getDate();
    const py = reduceNumber(
      sumDigitsOfString(String(day)) +
        sumDigitsOfString(String(month)) +
        sumDigitsOfString(String(currentYear))
    );
    const pm = reduceNumber(py + currentMonth);
    const pd = reduceNumber(pm + currentDay);
    return { personalYear: py, personalMonth: pm, personalDay: pd, forDate };
  };
  const nextAuspiciousDates = (
    targetNumbers: number[],
    daysOut = 90,
    limit = 6
  ) => {
    const results: string[] = [];
    const today = new Date();
    for (let i = 1; i <= daysOut && results.length < limit; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const ud = reduceNumber(
        sumDigitsOfString(String(d.getDate())) +
          sumDigitsOfString(String(d.getMonth() + 1)) +
          sumDigitsOfString(String(d.getFullYear()))
      );
      if (targetNumbers.includes(ud)) {
        results.push(d.toISOString().slice(0, 10));
      }
    }
    return results;
  };

  // pinnacles/personal/auspicious
  const dobParsed =
    detectType(dobQuery || query) === 'dob'
      ? parseDOB(dobQuery || query)
      : null;
  const pinnaclesAndChallenges = dobParsed
    ? calculatePinnaclesAndChallenges(dobQuery || query)
    : null;
  const personalYMD = dobParsed
    ? personalYearMonthDay(dobQuery || query)
    : null;
  const importantTargets: number[] = [];
  if (typeof root === 'number') importantTargets.push(root);
  if (typeof destiny === 'number' && !importantTargets.includes(destiny))
    importantTargets.push(destiny);
  if (typeof lifePath === 'number' && !importantTargets.includes(lifePath))
    importantTargets.push(lifePath);
  const auspiciousDates = importantTargets.length
    ? nextAuspiciousDates(importantTargets, 90, 6)
    : [];

  /* -----------------------------
     Career recommendation
  ----------------------------- */
  const careerMap: Record<number, string[]> = {
    1: [
      'Government jobs',
      'Civil Services',
      'Indian Foreign Services',
      'Teaching',
      'Administrative jobs',
      'Executives',
      'Managing Director',
      'Defence Services',
      'Politician',
      'Researcher',
    ],
    2: [
      'Music Composer',
      'Writer of fiction/poetry',
      'Journalist',
      'Actor',
      'Dancer',
      'Language Teacher / Professor',
      'Surgeon',
      'Diplomat',
      'Psychologist',
      'Advertising Creative / Copywriter',
    ],
    3: [
      'Politician',
      'Minister',
      'Advocate',
      'Judge',
      'Teacher',
      'Professor',
      'Doctor',
      'Banker',
      'Actor',
      'Research Scholar',
    ],
    4: [
      'Politics',
      'Logistics',
      'Transport',
      'Mechanical Engineer',
      'Civil Engineer',
      'Building Contractor',
      'Scientist',
      'Astrology',
      'Journalism',
      'Education',
    ],
    5: [
      'Businessman',
      'Banking / Insurance',
      'Lawyer',
      'Journalist',
      'Writer',
      'Accountant',
      'IT / Coding Professional',
      'Export-Import',
      'Marketing Research',
      'Economist',
    ],
    6: [
      'Fashion Designer',
      'Interior Decorator',
      'Architect',
      'Jewellery Designer',
      'Hotel Industry',
      'Restaurant',
      'Singer / Musician / Actor',
      'Healthcare Professionals',
      'Event Management',
      'Writer / Story Writer',
    ],
    7: [
      'Journalist',
      'Doctor',
      'Surgeon',
      'Pharmacist',
      'Diplomat',
      'Pilot',
      'Scientist',
      'Occult Scientist',
      'Film Industry',
      'Education',
    ],
    8: [
      'Administrator',
      'Executive',
      'Engineer',
      'Judiciary',
      'Advocate',
      'Real Estate Agent',
      'Company Director',
      'Lawyer / Judge',
      'Research (Chemistry / Physics / Maths)',
      'Teacher',
    ],
    9: [
      'Military',
      'Police',
      'Politics',
      'Law / Legal Fields',
      'Doctor',
      'Surgeon',
      'Astrologer / Numerologist / Tarot Reader',
      'Yoga Teacher',
      'Spiritual Advisor',
      'Sports Coach',
    ],
  };

  const handleAnalyzeCombined = async () => {
    const name = nameQuery.trim();
    const dob = dobQuery.trim();
    if (!name || !dob) {
      alert('Please provide both Name and DOB for a combined analysis.');
      return;
    }

    setIsAnalyzing(true);
    setChaldean(null);
    setPractical(null);
    setSuggestions([]);

    try {
      // Keep inputType as 'name' maybe — but we can set to 'dob' as well; set to null to indicate combined
      setInputType(null);
      setQuery(`${name} | ${dob}`);

      const apiResponse = await analyzeNumerologyAPI({ name, dob });

      if (!apiResponse?.success) {
        console.error('API response not successful', apiResponse);
        alert(
          `Combined analysis failed: ${apiResponse?.error || 'Unknown error'}`
        );
        setIsAnalyzing(false);
        return;
      }

      const data = apiResponse.data ?? {};
      const result = data.result ?? data;

      // Prefer chaldean subsystem
      let ch = result?.chaldean ?? null;
      if (!ch && (result?.root || result?.compound || result?.codeword))
        ch = result;
      if (!ch && data?.practical?.chaldean) ch = data.practical.chaldean;

      setChaldean(ch ?? null);
      setPractical(data.practical ?? null);
      setHasSearched(true);

      // generate name suggestions based on name portion
      await generateNameSuggestions(name, ch);
    } catch (err) {
      console.error('Combined Analysis Error:', err);
      alert('Failed to perform combined analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };
// helper to safely get careers for current root
const getCareersForRoot = (r: any): string[] => {
  // normalize root to a number if possible (e.g. root may be '—' or a string)
  const rn = typeof r === 'number' ? r : (typeof r === 'string' && /^\d+$/.test(r) ? Number(r) : null);
  if (!rn) return [];
  const arr = careerMap?.[rn];
  return Array.isArray(arr) ? arr : [];
};

  return (
    <div className='min-h-screen relative overflow-hidden py-12 bg-gradient-to-br from-[#07060a] via-[#11102a] to-[#0b1230]'>
      <div className='absolute top-24 left-12 w-72 h-72 bg-gradient-to-r from-purple-500/15 to-pink-400/10 rounded-full blur-3xl pointer-events-none' />
      <div className='absolute bottom-24 right-12 w-64 h-64 bg-gradient-to-r from-blue-400/12 to-cyan-300/10 rounded-full blur-3xl pointer-events-none' />

      <div className='relative z-10 container mx-auto px-6'>
        {/* top area: two-field search bar */}
        {/* top area: two-field search bar */}
        <div className='mb-6'>
          <div className='flex items-start gap-4'>
            <Button
              variant='ghost'
              onClick={onBack}
              className='glass-card px-3 py-2'
            >
              <ArrowLeft className='w-5 h-5' />
            </Button>

            <div className='flex-1'>
              <Card className='card-cosmic border-gradient'>
                <CardContent className='p-4'>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-3 items-center'>
                    {/* Name input */}
                    <div className='col-span-1 md:col-span-1 relative'>
                      <div className='absolute inset-y-0 left-3 flex items-center pointer-events-none'>
                        <Search className='w-5 h-5 text-white/40' />
                      </div>
                      <Input
                        type='text'
                        placeholder='Name (e.g. John Doe)'
                        value={nameQuery}
                        onChange={e => setNameQuery(e.target.value)}
                        className='pl-10 pr-3 h-12'
                      />
                    </div>

                    {/* DOB input */}
                    <div className='col-span-1 md:col-span-1'>
                      <Input
                        type='text'
                        placeholder='DOB (YYYY-MM-DD or DD/MM/YYYY)'
                        value={dobQuery}
                        onChange={e => setDobQuery(e.target.value)}
                        className='pl-4 pr-3 h-12'
                      />
                    </div>

                    {/* Single Analyze button */}
                    <div className='col-span-1 md:col-span-1 cursor-pointer flex justify-start'>
                      <Button
                        onClick={() => {
                          handleAnalyzeCombined();
                        }}
                        disabled={
                          isAnalyzing || !nameQuery.trim() || !dobQuery.trim()
                        }
                        className='h-10 cursor-pointer'
                      >
                        {isAnalyzing ? 'Analyzing...' : 'Analyze'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* GLOBAL HEADING */}
        <div className='mb-6'>
          <div className='flex items-center gap-4'>
            <div className='p-3 rounded bg-gradient-to-br from-purple-600/20 to-purple-400/10'>
              <Brain className='w-6 h-6 text-purple-300' />
            </div>
            <div>
              <h1 className='text-2xl font-semibold text-white'>
                Chaldean System
              </h1>
              <p className='text-sm text-white/60'>
                Ancient Babylonian wisdom — compound number takes precedence
              </p>
            </div>
          </div>
        </div>

        {/* main grid - LEFT is wider, RIGHT is sticky to avoid being overly tall */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Left column */}
          <div className='lg:col-span-2 space-y-4'>
            <Card
              className={`card-cosmic hover-lift ${isKarmicDebt ? 'ring-2 ring-amber-400' : ''}`}
            >
              <CardContent className='space-y-4 pt-6'>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                  <div className='p-3 bg-white/4 rounded text-center'>
                  <div className="flex items-center justify-between">
  <div className="text-xs text-white/60">Root</div>
  <span className="group inline-flex ml-2">
    <InfoTooltip text="In Chaldean numerology the Root (or Destiny root) is the primary expression of the name or birth influences — it shows character, natural talents and how you present yourself." />
  </span>
</div>

                    <div className='text-2xl font-semibold text-white'>
                      {root}
                    </div>
                    <div className='text-xs text-white/70 mt-2'>
                      {shortMeaning('Root', root)}
                    </div>
                  </div>

                  <div
                    className={`p-3 rounded ${isKarmicDebt ? 'bg-amber-900/30' : 'bg-white/6'}`}
                  >
           <div className="flex items-center gap-2">
  <div className="text-xs text-white/60">Compound</div>
  <span className="group inline-flex">
    <InfoTooltip text="Compound Number: In Chaldean numerology, compound numbers represent deeper karmic influences and hidden aspects of destiny. They often carry lessons or strengths that go beyond the single-digit root." />
  </span>
</div>

                    <div className='text-lg font-medium text-white mt-1'>
                      {compound}
                    </div>
                    <div className='text-xs text-white/70 mt-2'>
                      {typeof compound === 'number'
                        ? isKarmicDebt
                          ? 'Karmic Debt — important lessons'
                          : 'Compound number gives deep karmic & destiny influences'
                        : '—'}
                    </div>
                  </div>
                </div>

                {/* codeword / compound */}
                <div className='grid grid-cols-1 gap-3'>
                  <div className='p-3 bg-white/6 rounded text-center'>
                  <div className="flex items-center gap-2">
  <div className="text-xs text-white/60">Codeword</div>
  <span className="group inline-flex">
    <InfoTooltip text="Codeword: A symbolic keyword or phrase linked with your compound number. It represents the vibration, archetype, or key theme that defines your numerological pattern." />
  </span>
</div>

                    <div className='text-lg font-medium text-white mt-1'>
                      "{codeword}"
                    </div>
                  </div>
                </div>

                {/* wealth & auspicious */}
                <div className='grid grid-cols-2 gap-3'>
                  <div
                    className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(wealthScore)}`}
                  >
                    <div className='flex items-center gap-1 mb-1'>
                      {getScoreIcon(wealthScore)}
                      <span className='text-xs font-medium text-white'>
                        Wealth Potential
                      </span>
                    </div>
                    <div
                      className={`text-xl font-medium ${getScoreColor(wealthScore)}`}
                    >
                      {wealthScore}%
                    </div>
                  </div>
                  <div
                    className={`p-3 rounded-lg border bg-gradient-to-br ${getScoreGradient(auspiciousScore)}`}
                  >
                    <div className='flex items-center gap-1 mb-1'>
                      {getScoreIcon(auspiciousScore)}
                      <span className='text-xs font-medium text-white'>
                        Auspiciousness
                      </span>
                    </div>
                    <div
                      className={`text-xl font-medium ${getScoreColor(auspiciousScore)}`}
                    >
                      {auspiciousScore}%
                    </div>
                  </div>
                </div>

                {/* positive & watch */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                  <div className='p-3 rounded bg-white/5'>
                    <div className='text-xs text-emerald-300 flex items-center gap-1'>
                      <Sparkles className='w-3 h-3' /> Positive Traits
                    </div>
                    <div className='text-sm text-white/80 mt-2'>
                      {positiveTraits}
                    </div>
                  </div>
                  <div className='p-3 rounded bg-white/5'>
                    <div className='text-xs text-rose-300 flex items-center gap-1'>
                      <Eye className='w-3 h-3' /> Areas to Watch
                    </div>
                    <div className='text-sm text-white/80 mt-2'>
                      {negativeTraits}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className='card-cosmic p-4 glass-strong'>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Name Suggestions
                </CardTitle>
                <CardDescription className='text-xs text-white/70'>
                  Up to 5 names with strictly better Chaldean score than current
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className='space-y-3'>
                  {isGeneratingSuggestions ? (
                    <div className='text-sm text-white/60'>
                      Generating suggestions…
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className='text-xs text-white/60'>
                      {hasSearched
                        ? 'No better suggestions found — try tweaking your name or run analysis again.'
                        : 'Run an analysis to generate suggestions.'}
                    </div>
                  ) : (
                    suggestions.map((s, idx) => (
                      <div
                        key={idx}
                        className='flex items-center justify-between gap-2 p-2 rounded bg-white/3'
                      >
                        <div>
                          <div className='text-sm font-medium text-white'>
                            {s.name}
                          </div>
                          <div className='text-xs text-white/60'>
                            Root: {s.ch?.root ?? '—'} · Compound:{' '}
                            {s.ch?.compound ?? '—'}
                          </div>
                        </div>
                        <div className='flex items-center gap-2'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => copyToClipboard(s.name)}
                          >
                            Copy
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Career Guide (left, below suggestions) */}
            <Card className='card-cosmic p-4 glass-strong'>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Career Guide
                </CardTitle>
                <CardDescription className='text-xs text-white/70'>
                  Which careers are a good fit for your numerology
                </CardDescription>
              </CardHeader>

              <CardContent>
              <div className='space-y-3'>
  {(() => {
    const careers = getCareersForRoot(root);
    if (!careers.length) {
      return (
        <div className='text-xs text-white/60'>
          Run an analysis to generate career recommendations.
        </div>
      );
    }
    return (
      <>
        <div className='text-sm text-white'>Top recommended careers</div>
        <div className='flex flex-wrap gap-2 mt-2'>
          {careers.map((c, i) => (
            <div
              key={`${c}-${i}`}
              className='p-2 rounded bg-white/5 flex items-start justify-between'
            >
              <div>
                <div className='text-sm font-medium text-white'>{c}</div>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  })()}
</div>

              </CardContent>
            </Card>

            {/* If search is by DOB -> move Personal Year & Gemstone cards here (left column, below Career Guide) */}
            <>
              <Card className='card-cosmic p-4 glass-strong'>
                <CardHeader>
                  <CardTitle className='text-sm font-semibold'>
                    Gemstones, Colors & Auspicious Dates
                  </CardTitle>
                  <CardDescription className='text-xs text-white/70'>
                    Practical recommendations (Indian context)
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <div className='space-y-3'>
                    <div>
                      <div className='text-xs text-white/60'>
                        Gemstone & Color (by ruling planet)
                      </div>
                      {typeof root === 'number' && planetaryMap[root] ? (
                        <div className='mt-2'>
                          <div className='text-sm text-white'>
                            {planetaryMap[root].planet}
                          </div>
                          <div className='text-xs text-white/70 mt-1'>
                            Gemstone:{' '}
                            <strong>{planetaryMap[root].gemstone}</strong> ·
                            Color: <strong>{planetaryMap[root].color}</strong>
                          </div>
                        </div>
                      ) : (
                        <div className='text-xs text-white/60'>
                          Run an analysis to get gemstone & color suggestions.
                        </div>
                      )}
                    </div>

                    <div>
                      <div className='text-xs text-white/60'>
                        Auspicious Dates (simple search)
                      </div>
                      {auspiciousDates.length ? (
                        <div className='mt-2 text-xs text-white/70'>
                          Suggested dates (next 90 days):{' '}
                          <ul className='list-disc ml-4 mt-2'>
                            {auspiciousDates.map(d => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                          <div className='mt-1 text-xs text-white/60'>
                            Heuristic: dates where the Universal Day matches
                            your root/destiny/lifePath.
                          </div>
                        </div>
                      ) : (
                        <div className='text-xs text-white/60'>
                          No auspicious dates found in the next 90 days using
                          the simple heuristic; provide DOB or run analysis.
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
            <>
              <Card className={`card-cosmic p-4 glass-strong`}>
                <CardHeader>
                  <CardTitle className='text-sm font-semibold'>
                    Personal Year
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div>
                    {/* <div className="text-xs text-white/60 flex items-center justify-center gap-1"> Personality</div> */}
                    <div className='text-2xl font-semibold text-white'>
                      {personalYMD?.personalYear}
                    </div>
                    <div className='text-xs text-white/70 '>
                      {personalYearShortMeaning('Personal Year', personality)}
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className={`card-cosmic p-4 glass-strong`}>
                <CardHeader>
                  <CardTitle className='text-sm font-semibold'>
                    Personal Month
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div>
                    {/* <div className="text-xs text-white/60 flex items-center justify-center gap-1"> Personality</div> */}
                    <div className='text-2xl font-semibold text-white'>
                      {personalYMD?.personalMonth}
                    </div>
                    <div className='text-xs text-white/70 '>
                      {personalMonthShortMeaning('Personal Year', personality)}
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className={`card-cosmic p-4 glass-strong`}>
                <CardHeader>
                  <CardTitle className='text-sm font-semibold'>
                    Personal Day
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div>
                    {/* <div className="text-xs text-white/60 flex items-center justify-center gap-1"> Personality</div> */}
                    <div className='text-2xl font-semibold text-white'>
                      {personalYMD?.personalDay}
                    </div>
                    <div className='text-xs text-white/70 '>
                      {personalDayShortMeaning('Personal Year', personality)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          </div>

          {/* Right column (made sticky on large screens so it doesn't become excessively tall) */}
          <div className='space-y-4 lg:col-span-1 lg:sticky lg:top-28 lg:self-start'>
            <Card className={`card-cosmic p-4 glass-strong`}>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Lucky Numbers
                </CardTitle>
                <CardDescription className='text-xs text-white/70'>
                  Chaldean recommendations
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className='flex items-center justify-start'>
                  {lucky && lucky.length ? (
                    <div className='flex flex-wrap gap-2 justify-center'>
                      {lucky.map((n: number | string, i: number) => (
                        <div
                          key={i}
                          className='px-4 py-2 rounded-full bg-white/10 text-white text-base font-medium'
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className='text-xs text-white/60'>
                      No lucky numbers yet — run an analysis.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className={`card-cosmic p-4 glass-strong`}>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Destiny Number
                </CardTitle>
                {/* <CardDescription className="text-xs text-white/70">Chaldean recommendations</CardDescription> */}
              </CardHeader>

              <CardContent>
                <div className=''>
                  {/* <div className="text-xs text-white/60">Destiny</div> */}
                  <div className='text-2xl font-semibold text-white'>
                    {destiny}
                  </div>
                  <div className='text-xs text-white/70 '>
                    {destinyShortMeaning('Destiny', destiny)}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className={`card-cosmic p-4 glass-strong`}>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Soul Urge Number
                </CardTitle>
                {/* <CardDescription className="text-xs text-white/70">Chaldean recommendations</CardDescription> */}
              </CardHeader>

              <CardContent>
                <div>
                  {/* <div className="text-xs text-white/60 flex items-center justify-center gap-1"> </div> */}
                  <div className='text-2xl font-semibold text-white'>
                    {soul}
                  </div>
                  <div className='text-xs text-white/70 '>
                    {soulUrgeMeaning('Soul', soul)}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className={`card-cosmic p-4 glass-strong`}>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Personality Number
                </CardTitle>
                {/* <CardDescription className="text-xs text-white/70">Chaldean recommendations</CardDescription> */}
              </CardHeader>

              <CardContent>
                <div>
                  {/* <div className="text-xs text-white/60 flex items-center justify-center gap-1"> Personality</div> */}
                  <div className='text-2xl font-semibold text-white'>
                    {personality}
                  </div>
                  <div className='text-xs text-white/70 '>
                    {personalityMeaning('Personality', personality)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* --- Compatibility (partner name + dob only) --- */}
            <Card className='card-cosmic p-4 glass-strong'>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Compatibility (partner)
                </CardTitle>
                <CardDescription className='text-xs text-white/70'>
                  Provide partner's Name & DOB to auto-calc Root & Destiny
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className='space-y-3'>
                  <div className='text-xs text-white/60'>Your Root</div>
                  <div className='text-2xl font-semibold text-white'>
                    {root}
                  </div>

                  <div className='mt-3'>
                    <div className='text-xs text-white/60'>Partner — Name</div>
                    <Input
                      type='text'
                      placeholder='Partner name (e.g. Jane Doe)'
                      value={partnerName}
                      onChange={e => setPartnerName(e.target.value)}
                      className='h-10 mt-1'
                    />
                  </div>

                  <div className='mt-2'>
                    <div className='text-xs text-white/60'>Partner — DOB</div>
                    <Input
                      type='text'
                      placeholder='Partner DOB (YYYY-MM-DD or DD/MM/YYYY)'
                      value={partnerDob}
                      onChange={e => setPartnerDob(e.target.value)}
                      className='h-10 mt-1'
                    />
                  </div>

                  <div className='mt-3 flex gap-2'>
                    <Button
                      onClick={async () => {
                        if (!partnerName.trim() && !partnerDob.trim()) {
                          alert('Enter partner name and/or DOB to analyze.');
                          return;
                        }
                        setPartnerAnalysisLoading(true);
                        try {
                          // try API first
                          let pRoot: number | string = '';
                          let pDestiny: number | string = '';

                          try {
                            const payload: any = {};
                            if (partnerName.trim())
                              payload.name = partnerName.trim();
                            if (partnerDob.trim())
                              payload.dob = partnerDob.trim();

                            if (payload.name || payload.dob) {
                              const res = await analyzeNumerologyAPI(payload);
                              if (res?.success) {
                                const data = res.data ?? {};
                                const result = data.result ?? data;
                                const ch =
                                  result?.chaldean ??
                                  (result?.root ||
                                  result?.compound ||
                                  result?.codeword
                                    ? result
                                    : null);
                                if (ch) {
                                  if (typeof ch.root === 'number')
                                    pRoot = ch.root;
                                  if (typeof ch.destiny === 'number')
                                    pDestiny = ch.destiny;
                                } else {
                                  if (typeof result.rootNumber === 'number')
                                    pRoot = result.rootNumber;
                                  if (typeof result.destinyNumber === 'number')
                                    pDestiny = result.destinyNumber;
                                }
                              }
                            }
                          } catch (err) {
                            // API failed — we'll fallback to local heuristics
                          }

                          // Local fallback: root from name, destiny from DOB
                          const computeRootFromNameLocal = (name: string) => {
                            const letters = (name || '')
                              .toUpperCase()
                              .replace(/[^A-Z]/g, '')
                              .split('');
                            const total = letters.reduce(
                              (s, ch) => s + (ch.charCodeAt(0) - 64),
                              0
                            );
                            return reduceNumber(total);
                          };
                          const computeDestinyFromDobLocal = (
                            dobText: string
                          ) => {
                            const p = parseDOB(dobText);
                            if (!p) return null;
                            const s =
                              p.day +
                              p.month +
                              sumDigitsOfString(String(p.year));
                            return reduceNumber(s);
                          };

                          if (!pRoot && partnerName.trim()) {
                            pRoot = computeRootFromNameLocal(
                              partnerName.trim()
                            );
                          }
                          if (!pDestiny && partnerDob.trim()) {
                            const dd = computeDestinyFromDobLocal(
                              partnerDob.trim()
                            );
                            if (dd !== null) pDestiny = dd;
                          }

                          // extra fallback: if still no root but DOB present
                          if (!pRoot && partnerDob.trim()) {
                            const p = parseDOB(partnerDob.trim());
                            if (p)
                              pRoot = reduceNumber(
                                p.day +
                                  p.month +
                                  sumDigitsOfString(String(p.year))
                              );
                          }

                          // set states
                          setPartnerRoot(
                            typeof pRoot === 'number'
                              ? pRoot
                              : pRoot
                                ? Number(pRoot)
                                : ''
                          );
                          setPartnerDestiny(
                            typeof pDestiny === 'number'
                              ? pDestiny
                              : pDestiny
                                ? Number(pDestiny)
                                : '—'
                          );
                        } finally {
                          setPartnerAnalysisLoading(false);
                        }
                      }}
                      disabled={partnerAnalysisLoading}
                      className='h-10'
                    >
                      {partnerAnalysisLoading
                        ? 'Analyzing...'
                        : 'Analyze partner'}
                    </Button>
                  </div>

                  {/* display partner numbers & compatibility */}
                  <div className='mt-3'>
                    <div className='text-xs text-white/60'>Partner Root</div>
                    <div className='text-xl font-medium text-white mt-1'>
                      {String(partnerRoot) || '—'}
                    </div>

                    <div className='text-xs text-white/60 mt-2'>
                      Partner Destiny
                    </div>
                    <div className='text-xl font-medium text-white mt-1'>
                      {String(partnerDestiny || '—')}
                    </div>

                    <div className='text-xs text-white/60 mt-3'>
                      Compatibility Score
                    </div>
                    <div className='text-2xl font-semibold text-white mt-1'>
                      {(() => {
                        const a =
                          typeof root === 'number' ? root : Number(root);
                        const b =
                          typeof partnerRoot === 'number'
                            ? partnerRoot
                            : Number(partnerRoot);
                        const valid =
                          Number.isFinite(a) &&
                          Number.isFinite(b) &&
                          a >= 1 &&
                          a <= 9 &&
                          b >= 1 &&
                          b <= 9;
                        return valid ? `${compatibilityScore(a, b)}%` : '—';
                      })()}
                    </div>
                    <div className='text-xs text-white/70 mt-1'>
                      {(() => {
                        const a =
                          typeof root === 'number' ? root : Number(root);
                        const b =
                          typeof partnerRoot === 'number'
                            ? partnerRoot
                            : Number(partnerRoot);
                        const valid = Number.isFinite(a) && Number.isFinite(b);
                        if (!valid)
                          return 'Analyze partner to compute compatibility.';
                        const score = compatibilityScore(a, b) ?? 0;
                        return score >= 75
                          ? 'High compatibility'
                          : score >= 45
                            ? 'Moderate compatibility'
                            : 'Low compatibility';
                      })()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className='card-cosmic p-4 glass-strong'>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Ruling Planet — Summary
                </CardTitle>
                <CardDescription className='text-xs text-white/70'>
                  Planet that rules your Root number
                </CardDescription>
              </CardHeader>

              <CardContent>
                {typeof root === 'number' && userPlanetSummary ? (
                  <div className='flex items-start gap-3'>
                    <div className='pt-1'>
                      {(() => {
                        const p = rulingPlanetFor(root);
                        const Icon = p.Icon;
                        return <Icon className='w-6 h-6 text-white/80' />;
                      })()}
                    </div>
                    <div>
                      <div className='text-sm font-medium text-white'>
                        {userPlanetSummary.planet}
                      </div>
                      <div className='text-xs text-white/70 mt-1'>
                        {userPlanetSummary.traits}
                      </div>
                      <div className='text-xs text-white/60 mt-2'>
                        Tip: Jupiter/Venus often bring benefic energy;
                        Saturn/Rahu/Ketu bring karmic growth & discipline.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className='text-xs text-white/60'>
                    Run an analysis to see the ruling planet and a short
                    description.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pinnacle Cycles & Challenges (stay on right) */}
            <Card className='card-cosmic p-4 glass-strong'>
              <CardHeader>
                <CardTitle className='text-sm font-semibold'>
                  Pinnacle Cycles & Challenges
                </CardTitle>
                <CardDescription className='text-xs text-white/70'>
                  Major life cycles from birth date
                </CardDescription>
              </CardHeader>

              <CardContent>
                {!pinnaclesAndChallenges ? (
                  <div className='text-xs text-white/60'>
                    Provide a DOB to compute Pinnacles & Challenges.
                  </div>
                ) : (
                  <div className='space-y-2'>
                    <div className='text-xs text-white/60'>Pinnacles</div>
                    <div className='flex flex-wrap gap-2'>
                      {pinnaclesAndChallenges.pinnacles.map(
                        (p: number, i: number) => (
                          <div key={i} className='p-2 rounded bg-white/5'>
                            <div className='text-sm font-medium text-white'>
                              P{i + 1}: {p}
                            </div>
                            <div className='text-xs text-white/60 mt-1'>
                              {shortMeaning(`Pinnacle ${i + 1}`, p)}
                            </div>
                          </div>
                        )
                      )}
                    </div>

                    <div className='text-xs text-white/60 mt-2'>Challenges</div>
                    <div className='flex flex-wrap gap-2'>
                      {pinnaclesAndChallenges.challenges.map(
                        (c: number, i: number) => (
                          <div key={i} className='p-2 rounded bg-white/5'>
                            <div className='text-sm font-medium text-white'>
                              C{i + 1}: {c}
                            </div>
                            <div className='text-xs text-white/60 mt-1'>
                              {shortMeaning(`Challenge ${i + 1}`, c)}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* If search is NOT DOB -> show Personal Year & Gemstones on right (keeps layout balanced) */}
          </div>
        </div>
      </div>
    </div>
  );
}
