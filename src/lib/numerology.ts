/**
 * Comprehensive Numerology Reference and Analysis Function
 *
 * This file contains the core logic and data for performing numerological analysis
 * across three distinct systems: Chaldean, Pythagorean, and adapted Kabbalah.
 *
 * @version 2.0.0
 * @author Indrajeetor
 */

// --- Shared Type Definitions ---
interface NumberInfo {
  codeword: string;
  wealth: number; // A subjective score (0-100) for material potential.
  auspicious: number; // A subjective score (0-100) for general fortune.
  positiveTraits: string;
  negativeTraits: string;
  isKarmicDebt?: boolean;
}

interface MasterInfo {
  title: string;
  description: string;
}

interface KarmicDebtInfo {
  title: string;
  description: string;
}

export interface SystemResult extends NumberInfo {
  root: number;
  compound: number;
  isMaster?: boolean;
  masterTitle?: string;
  masterDescription?: string;
  isKarmicDebt?: boolean;
  karmicDebtTitle?: string;
  karmicDebtDescription?: string;
}

export interface AnalysisResult {
  chaldean: SystemResult;
  pythagorean: SystemResult;
  kabbalah: SystemResult;
  vedic: SystemResult;
  chinese: SystemResult;
}

// --- Reference Data Object ---
export const NUMEROLOGY_REFERENCE = {
  /**
   * Letter-to-number mappings for each system.
   * Note the key differences:
   * - Chaldean: 1-8 system based on phonetic vibration. Number 9 is sacred and unassigned.
   * - Pythagorean: Standard 1-9 system used in modern Western numerology.
   * - Kabbalah (Adapted): Uses the Pythagorean chart as its basis for Latin alphabet analysis.
   */
  letters: {
    chaldean: {
      A: 1,
      B: 2,
      C: 3,
      D: 4,
      E: 5,
      F: 8,
      G: 3,
      H: 5,
      I: 1,
      J: 1,
      K: 2,
      L: 3,
      M: 4,
      N: 5,
      O: 7,
      P: 8,
      Q: 1,
      R: 2,
      S: 3,
      T: 4,
      U: 6,
      V: 6,
      W: 6,
      X: 5,
      Y: 1,
      Z: 7,
    },
    pythagorean: {
      A: 1,
      B: 2,
      C: 3,
      D: 4,
      E: 5,
      F: 6,
      G: 7,
      H: 8,
      I: 9,
      J: 1,
      K: 2,
      L: 3,
      M: 4,
      N: 5,
      O: 6,
      P: 7,
      Q: 8,
      R: 9,
      S: 1,
      T: 2,
      U: 3,
      V: 4,
      W: 5,
      X: 6,
      Y: 7,
      Z: 8,
    },
    kabbalah: {
      // This common adaptation of Kabbalah for the Latin alphabet uses the Pythagorean chart.
      A: 1,
      B: 2,
      C: 3,
      D: 4,
      E: 5,
      F: 6,
      G: 7,
      H: 8,
      I: 9,
      J: 1,
      K: 2,
      L: 3,
      M: 4,
      N: 5,
      O: 6,
      P: 7,
      Q: 8,
      R: 9,
      S: 1,
      T: 2,
      U: 3,
      V: 4,
      W: 5,
      X: 6,
      Y: 7,
      Z: 8,
    },
    vedic: {
      // Vedic mappings vary by tradition; here's a reasonable adapted chart
      A: 5, B: 1, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1, J: 1, K: 2, L: 3,
      M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2, S: 3, T: 4, U: 6, V: 6, W: 6, X: 5,
      Y: 1, Z: 7,
    },
    // --- NEW: Chinese (Lo-Shu inspired mapping, adapted for Latin letters) ---
    chinese: {
      // We map letters onto 1-9 range by a simple adapted chart (can be tuned)
      A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9, J: 1, K: 2, L: 3,
      M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9, S: 1, T: 2, U: 3, V: 4, W: 5, X: 6,
      Y: 7, Z: 8,
    },
  },
  /**
   * Interpretations for single-digit (root) and compound numbers.
   * Chaldean analysis relies HEAVILY on the compound number meanings (10-52).
   * Pythagorean analysis uses root numbers but gives special precedence to
   * Master Numbers (11, 22, 33) and Karmic Debt Numbers (13, 14, 16, 19).
   */
  numbers: {
    chaldean: {
      // Single Digit Meanings (Outer Self)
      1: {
        codeword: 'The Leader',
        wealth: 75,
        auspicious: 75,
        positiveTraits: 'Innovative, independent, pioneering, authoritative.',
        negativeTraits: 'Egotistical, domineering, impatient, self-centered.',
      },
      2: {
        codeword: 'The Harmonizer',
        wealth: 60,
        auspicious: 65,
        positiveTraits: 'Diplomatic, sensitive, gentle, cooperative.',
        negativeTraits:
          'Over-sensitive, indecisive, timid, dislikes confrontation.',
      },
      3: {
        codeword: 'The Communicator',
        wealth: 70,
        auspicious: 70,
        positiveTraits: 'Expressive, creative, optimistic, charismatic.',
        negativeTraits:
          'Scattered focus, superficial, susceptible to manipulation.',
      },
      4: {
        codeword: 'The Builder',
        wealth: 55,
        auspicious: 50,
        positiveTraits: 'Disciplined, practical, reliable, organized.',
        negativeTraits: 'Rigid, rebellious, stubborn, lacks self-confidence.',
      },
      5: {
        codeword: 'The Adventurer',
        wealth: 65,
        auspicious: 65,
        positiveTraits: 'Versatile, adventurous, free-spirited, communicative.',
        negativeTraits: 'Impulsive, restless, impatient, risk-prone.',
      },
      6: {
        codeword: 'The Nurturer',
        wealth: 80,
        auspicious: 85,
        positiveTraits: 'Responsible, caring, nurturing, community-focused.',
        negativeTraits:
          'Anxious, self-sacrificing, prone to worry, meddlesome.',
      },
      7: {
        codeword: 'The Mystic',
        wealth: 50,
        auspicious: 60,
        positiveTraits:
          'Intuitive, analytical, wise, introspective, spiritual.',
        negativeTraits:
          'Isolative, skeptical, secretive, appears aloof or odd.',
      },
      8: {
        codeword: 'The Executive',
        wealth: 90,
        auspicious: 85,
        positiveTraits: 'Ambitious, successful, powerful, determined.',
        negativeTraits:
          'Materialistic, authoritarian, prone to stress, workaholic.',
      },
      9: {
        codeword: 'The Humanitarian',
        wealth: 68,
        auspicious: 78,
        positiveTraits: 'Compassionate, generous, philanthropic, idealistic.',
        negativeTraits:
          'Overly idealistic, emotionally dramatic, can be defensive.',
      },

      // Compound Number Meanings (Inner Destiny / Core Vibration)
      10: {
        codeword: 'The Wheel of Fortune',
        wealth: 70,
        auspicious: 70,
        positiveTraits:
          'Potential for great success, ability to manifest desires.',
        negativeTraits:
          'Risk of rise and fall, honor or dishonor based on actions.',
      },
      11: {
        codeword: 'The Hidden Dagger',
        wealth: 20,
        auspicious: 25,
        positiveTraits: 'Reveals hidden truths, encourages harmony.',
        negativeTraits:
          'Warns of hidden trials, treachery, and deceit from others.',
      },
      12: {
        codeword: 'The Sacrifice',
        wealth: 30,
        auspicious: 30,
        positiveTraits:
          'Teaches wisdom through submission, highlights learning.',
        negativeTraits:
          'A pattern of being sacrificed for the plans of others; victimhood.',
      },
      13: {
        codeword: 'The Upheaval',
        wealth: 40,
        auspicious: 40,
        positiveTraits: 'Power to create radical transformation, genius.',
        negativeTraits:
          'If power is used selfishly, brings self-destruction; unexpected changes.',
      },
      14: {
        codeword: 'The Messenger',
        wealth: 65,
        auspicious: 70,
        positiveTraits:
          'Magnetic communication, fortunate for media and speculation.',
        negativeTraits:
          'Danger from natural elements, risk from relying on others.',
      },
      15: {
        codeword: 'The Enchanter',
        wealth: 90,
        auspicious: 95,
        positiveTraits:
          'Extremely lucky; bestows eloquence, magnetism, and charisma.',
        negativeTraits:
          'Can be used for manipulation if aligned with negative numbers.',
      },
      16: {
        codeword: 'The Shattered Citadel',
        wealth: 10,
        auspicious: 15,
        positiveTraits: 'Forces rebuilding on a stronger foundation.',
        negativeTraits:
          'Warns of sudden downfall, accidents, and defeat of plans.',
      },
      17: {
        codeword: 'The Star of the Magi',
        wealth: 95,
        auspicious: 98,
        positiveTraits:
          'Highly spiritual; promises peace, love, and rising above trials.',
        negativeTraits: 'Reduces to 8, must manage material temptations.',
      },
      18: {
        codeword: 'The Spiritual-Material Conflict',
        wealth: 25,
        auspicious: 20,
        positiveTraits: 'Builds resilience through conflict.',
        negativeTraits:
          'Bitter quarrels, family strife, war, treachery from others.',
      },
      19: {
        codeword: 'The Prince of Heaven',
        wealth: 100,
        auspicious: 100,
        positiveTraits:
          'Extremely fortunate; promises victory, happiness, and success.',
        negativeTraits: 'Can lead to complacency if not appreciated.',
      },
      20: {
        codeword: 'The Awakening',
        wealth: 40,
        auspicious: 50,
        positiveTraits:
          'A call to action for a great cause; brings new purpose.',
        negativeTraits: 'Not a material number; financial success is doubtful.',
      },
      21: {
        codeword: 'The Crown of the Magi',
        wealth: 95,
        auspicious: 95,
        positiveTraits: 'Promises universal success, advancement, and honors.',
        negativeTraits:
          'Victory comes only after a long struggle and many tests.',
      },
      22: {
        codeword: 'The Blind Fool',
        wealth: 15,
        auspicious: 10,
        positiveTraits:
          'Forces one to develop spiritual awareness and alertness.',
        negativeTraits:
          'Warning of illusion, delusion, and mistakes in judgment.',
      },
      23: {
        codeword: 'The Royal Star of the Lion',
        wealth: 100,
        auspicious: 100,
        positiveTraits:
          'Guarantees help from superiors and protection; a promise of success.',
        negativeTraits:
          'The power can be overwhelming if not handled with grace.',
      },
      24: {
        codeword: 'Love, Money, & Creativity',
        wealth: 90,
        auspicious: 95,
        positiveTraits:
          'Fortunate; promises assistance, financial success, and love.',
        negativeTraits: 'Temptation towards self-indulgence and arrogance.',
      },
      25: {
        codeword: 'Wisdom Through Experience',
        wealth: 60,
        auspicious: 70,
        positiveTraits:
          'Success through learning from past mistakes; excellent judgment.',
        negativeTraits:
          'Not a material number; financial success must come from elsewhere.',
      },
      26: {
        codeword: 'Partnership Troubles',
        wealth: 10,
        auspicious: 10,
        positiveTraits:
          'Teaches self-reliance and the importance of trusting intuition.',
        negativeTraits:
          'Warns of dangers and disappointments from bad associations.',
      },
      27: {
        codeword: 'The Sceptre',
        wealth: 85,
        auspicious: 90,
        positiveTraits:
          'Excellent and fortunate; promises authority, command, and rewards.',
        negativeTraits:
          "Must carry out one's own ideas and not be swayed by others.",
      },
      28: {
        codeword: 'The Frustrating Contradiction',
        wealth: 35,
        auspicious: 30,
        positiveTraits: 'Great promise and potential for success.',
        negativeTraits:
          'Risk of success being taken away; loss through misplaced trust.',
      },
      29: {
        codeword: 'Grace Under Pressure',
        wealth: 15,
        auspicious: 20,
        positiveTraits:
          'Develops immense spiritual strength through adversity.',
        negativeTraits:
          'A number of heavy karmic tests, uncertainty, and deception.',
      },
      30: {
        codeword: 'The Loner',
        wealth: 50,
        auspicious: 50,
        positiveTraits:
          'Mental superiority, thoughtful deduction, rewarding inner life.',
        negativeTraits: 'Isolation, loneliness, puts material things aside.',
      },
      31: {
        codeword: 'The Isolate',
        wealth: 45,
        auspicious: 45,
        positiveTraits:
          'Self-contained, self-sufficient, often indicates genius.',
        negativeTraits:
          'Even more isolated than 30; feels lonely even in a crowd.',
      },
      32: {
        codeword: "The Politician's Vibration",
        wealth: 75,
        auspicious: 80,
        positiveTraits:
          'Magical power to communicate and sway the masses; very fortunate.',
        negativeTraits:
          'Plans can be wrecked by listening to the foolishness of others.',
      },
      33: {
        codeword: 'The Master Teacher (Chaldean)',
        wealth: 90,
        auspicious: 95,
        positiveTraits:
          'A number of well-deserved karmic reward; luck in love and finance.',
        negativeTraits:
          'Must avoid laziness and superiority; requires humility.',
      },
      34: {
        codeword: 'Growth Through Experience',
        wealth: 60,
        auspicious: 70,
        positiveTraits:
          'Success through learning from past mistakes; excellent judgment.',
        negativeTraits:
          'Not a material number; financial success must come from elsewhere.',
      },
      35: {
        codeword: 'Catastrophic Alliances',
        wealth: 10,
        auspicious: 10,
        positiveTraits:
          'Teaches self-reliance and the importance of trusting intuition.',
        negativeTraits:
          'Warns of dangers and disappointments from bad associations.',
      },
      36: {
        codeword: 'Authority and Command',
        wealth: 85,
        auspicious: 90,
        positiveTraits:
          'Excellent and fortunate; promises authority, command, and rewards.',
        negativeTraits:
          "Must carry out one's own ideas and not be swayed by others.",
      },
      37: {
        codeword: 'The Royal Star of the Bull',
        wealth: 95,
        auspicious: 95,
        positiveTraits:
          'Potent; good friendships, love, strong public magnetism.',
        negativeTraits: 'Success is easier in partnership, not alone.',
      },
      38: {
        codeword: 'Frustration and Deception',
        wealth: 15,
        auspicious: 20,
        positiveTraits:
          'Develops immense spiritual strength through adversity.',
        negativeTraits:
          'A number of heavy karmic tests, uncertainty, and deception.',
      },
      39: {
        codeword: 'Intellectual Solitude',
        wealth: 50,
        auspicious: 50,
        positiveTraits:
          'Mental superiority, thoughtful deduction, rewarding inner life.',
        negativeTraits: 'Isolation, loneliness, puts material things aside.',
      },
      40: {
        codeword: 'Retreat and Rejuvenation',
        wealth: 45,
        auspicious: 45,
        positiveTraits:
          'Self-contained, self-sufficient, often indicates genius.',
        negativeTraits:
          'Even more isolated than 30; feels lonely even in a crowd.',
      },
      41: {
        codeword: 'Resourceful Communication',
        wealth: 75,
        auspicious: 80,
        positiveTraits:
          'Magical power to communicate and sway the masses; very fortunate.',
        negativeTraits:
          'Plans can be wrecked by listening to the foolishness of others.',
      },
      42: {
        codeword: 'Fortunate Partnerships',
        wealth: 90,
        auspicious: 95,
        positiveTraits:
          'Fortunate; promises assistance, financial success, and love.',
        negativeTraits: 'Temptation towards self-indulgence and arrogance.',
      },
      43: {
        codeword: 'Revolution and Failure',
        wealth: 5,
        auspicious: 5,
        positiveTraits: 'Acts as a catalyst for necessary change.',
        negativeTraits:
          'Unfortunate; symbolizes upheaval, strife, conflict, and failure.',
      },
      44: {
        codeword: 'Ruinous Alliances',
        wealth: 10,
        auspicious: 10,
        positiveTraits:
          'Teaches self-reliance and the importance of trusting intuition.',
        negativeTraits:
          'Warns of dangers and disappointments from bad associations.',
      },
      45: {
        codeword: 'Influential Command',
        wealth: 85,
        auspicious: 90,
        positiveTraits:
          'Excellent and fortunate; promises authority, command, and rewards.',
        negativeTraits:
          "Must carry out one's own ideas and not be swayed by others.",
      },
      46: {
        codeword: 'Fortunate Partnerships (Enhanced)',
        wealth: 95,
        auspicious: 95,
        positiveTraits:
          'Potent; good friendships, love, strong public magnetism.',
        negativeTraits: 'Success is easier in partnership, not alone.',
      },
      47: {
        codeword: 'Hidden Strife and Pressure',
        wealth: 15,
        auspicious: 20,
        positiveTraits:
          'Develops immense spiritual strength through adversity.',
        negativeTraits:
          'A number of heavy karmic tests, uncertainty, and deception.',
      },
      48: {
        codeword: 'Uncertain Outcome',
        wealth: 50,
        auspicious: 50,
        positiveTraits:
          'Mental superiority, thoughtful deduction, rewarding inner life.',
        negativeTraits: 'Isolation, loneliness, puts material things aside.',
      },
      49: {
        codeword: 'Contemplative Isolation',
        wealth: 45,
        auspicious: 45,
        positiveTraits:
          'Self-contained, self-sufficient, often indicates genius.',
        negativeTraits:
          'Even more isolated than 30; feels lonely even in a crowd.',
      },
      50: {
        codeword: 'Independent Communication',
        wealth: 75,
        auspicious: 80,
        positiveTraits:
          'Magical power to communicate and sway the masses; very fortunate.',
        negativeTraits:
          'Plans can be wrecked by listening to the foolishness of others.',
      },
      51: {
        codeword: 'The Warrior',
        wealth: 80,
        auspicious: 75,
        positiveTraits: 'Promises sudden advancement; favorable for leaders.',
        negativeTraits:
          'Brings the threat of dangerous enemies and assassination.',
      },
      52: {
        codeword: 'The Phoenix (or The Great Disaster)',
        wealth: 5,
        auspicious: 5,
        positiveTraits: 'Acts as a catalyst for necessary change.',
        negativeTraits:
          'Unfortunate; symbolizes upheaval, strife, conflict, and failure.',
      },
    },
    pythagorean: {
      // Root Number Meanings
      1: {
        codeword: 'The Leader',
        wealth: 70,
        auspicious: 70,
        positiveTraits: 'Independent, pioneering, ambitious, original.',
        negativeTraits: 'Egotistical, arrogant, stubborn, domineering.',
      },
      2: {
        codeword: 'The Diplomat',
        wealth: 60,
        auspicious: 65,
        positiveTraits: 'Cooperative, sensitive, intuitive, supportive.',
        negativeTraits: 'Timid, over-sensitive, indecisive, dependent.',
      },
      3: {
        codeword: 'The Communicator',
        wealth: 70,
        auspicious: 75,
        positiveTraits: 'Expressive, creative, sociable, optimistic, charming.',
        negativeTraits:
          'Scattered, superficial, gossipy, prone to exaggeration.',
      },
      4: {
        codeword: 'The Builder',
        wealth: 50,
        auspicious: 50,
        positiveTraits: 'Practical, stable, hard-working, disciplined.',
        negativeTraits: 'Rigid, dogmatic, stubborn, unimaginative.',
      },
      5: {
        codeword: 'The Adventurer',
        wealth: 75,
        auspicious: 75,
        positiveTraits: 'Versatile, freedom-loving, adaptable, curious.',
        negativeTraits:
          'Restless, impulsive, irresponsible, prone to addiction.',
      },
      6: {
        codeword: 'The Nurturer',
        wealth: 85,
        auspicious: 85,
        positiveTraits: 'Responsible, caring, healing, compassionate.',
        negativeTraits: 'Self-righteous, meddlesome, anxious, perfectionistic.',
      },
      7: {
        codeword: 'The Seeker',
        wealth: 50,
        auspicious: 55,
        positiveTraits: 'Analytical, spiritual, introspective, wise.',
        negativeTraits: 'Aloof, secretive, isolated, skeptical, cold.',
      },
      8: {
        codeword: 'The Executive',
        wealth: 80,
        auspicious: 80,
        positiveTraits: 'Ambitious, powerful, prosperous, authoritative.',
        negativeTraits: 'Materialistic, controlling, demanding, impatient.',
      },
      9: {
        codeword: 'The Humanitarian',
        wealth: 65,
        auspicious: 70,
        positiveTraits: 'Compassionate, charitable, idealistic, selfless.',
        negativeTraits:
          'Overly emotional, impractical, self-sacrificing to a fault.',
      },

      // Master Number Meanings
      11: {
        codeword: 'The Intuitive Visionary',
        wealth: 40,
        auspicious: 50,
        positiveTraits:
          'Heightened intuition, spiritual insight, inspirational.',
        negativeTraits:
          'Nervous tension, impractical, lives in a fantasy world.',
      },
      22: {
        codeword: 'The Master Builder',
        wealth: 80,
        auspicious: 85,
        positiveTraits:
          'Turns dreams into reality, practical visionary, powerful.',
        negativeTraits:
          'Intense pressure, self-doubt, can be overwhelmed by own potential.',
      },
      33: {
        codeword: 'The Master Teacher',
        wealth: 90,
        auspicious: 95,
        positiveTraits: 'Unconditional love, healing, compassionate, guiding.',
        negativeTraits: 'Overburdened, perfectionistic, can become a martyr.',
      },

      // Karmic Debt Number Meanings
      13: {
        codeword: "The Builder's Toil",
        wealth: 30,
        auspicious: 30,
        positiveTraits: 'Builds success through diligent, focused effort.',
        negativeTraits:
          'Obstacles, frustration, need to overcome past-life laziness.',
        isKarmicDebt: true,
      },
      14: {
        codeword: 'The Temperance Test',
        wealth: 55,
        auspicious: 50,
        positiveTraits: 'Learns commitment and stability through experience.',
        negativeTraits:
          'Unexpected changes, risk of excess, must learn self-control.',
        isKarmicDebt: true,
      },
      16: {
        codeword: "The Ego's Fall",
        wealth: 20,
        auspicious: 20,
        positiveTraits: 'Spiritual awakening through humility and rebuilding.',
        negativeTraits:
          'Loss of ego, destruction of the old, difficult relationships.',
        isKarmicDebt: true,
      },
      19: {
        codeword: 'The Test of Independence',
        wealth: 60,
        auspicious: 60,
        positiveTraits: 'Learns to lead and stand alone effectively.',
        negativeTraits:
          'Must learn to accept help, overcome selfishness and abuse of power.',
        isKarmicDebt: true,
      },
    },
    kabbalah: {
      1: {
        codeword: 'Progression',
        wealth: 65,
        auspicious: 70,
        positiveTraits: 'Initiation, leadership, new beginnings, creativity.',
        negativeTraits: 'Impatience, egotism, isolation, assertiveness.',
      },
      2: {
        codeword: 'Expansion',
        wealth: 60,
        auspicious: 65,
        positiveTraits: 'Cooperation, diplomacy, partnership, sensitivity.',
        negativeTraits: 'Dependency, indecisiveness, over-sensitivity.',
      },
      3: {
        codeword: 'Love',
        wealth: 75,
        auspicious: 80,
        positiveTraits: 'Affection, creativity, expression, sociability.',
        negativeTraits: 'Idealism, superficiality, scattered energy.',
      },
      4: {
        codeword: 'Unfortunate',
        wealth: 30,
        auspicious: 30,
        positiveTraits:
          'Builds strength through practicality and responsibility.',
        negativeTraits: 'Obstacles, limitations, rigidity, fruitlessness.',
      },
      5: {
        codeword: 'Creation',
        wealth: 70,
        auspicious: 65,
        positiveTraits: 'Innovation, freedom, adventure, versatility, healing.',
        negativeTraits: 'Instability, restlessness, impulsiveness.',
      },
      6: {
        codeword: 'Fulfillment',
        wealth: 80,
        auspicious: 85,
        positiveTraits:
          'Harmony, nurturing, responsibility, community service.',
        negativeTraits: 'Complacency, self-sacrifice, anxiety.',
      },
      7: {
        codeword: 'Magic',
        wealth: 55,
        auspicious: 60,
        positiveTraits: 'Mysticism, introspection, wisdom, analytical thought.',
        negativeTraits: 'Isolation, skepticism, secrecy, aloofness.',
      },
      8: {
        codeword: 'Dashing',
        wealth: 75,
        auspicious: 70,
        positiveTraits: 'Ambition, power, success, achievement, practicality.',
        negativeTraits: 'Impulse, materialism, impatience, arrogance.',
      },
      9: {
        codeword: 'Success',
        wealth: 85,
        auspicious: 80,
        positiveTraits: 'Completion, generosity, selflessness, compassion.',
        negativeTraits: 'Arrogance, emotional detachment, over-extension.',
      },
    },
    vedic: {
      1: { codeword: 'Sovereign', wealth: 75, auspicious: 70, positiveTraits: 'Leadership, willpower, initiative.', negativeTraits: 'Stubbornness, pride.' },
      2: { codeword: 'Supporter', wealth: 60, auspicious: 65, positiveTraits: 'Diplomacy, empathy.', negativeTraits: 'Dependency, indecision.' },
      3: { codeword: 'Creator', wealth: 70, auspicious: 75, positiveTraits: 'Expression, creativity.', negativeTraits: 'Scattered energy.' },
      4: { codeword: 'Stability', wealth: 55, auspicious: 50, positiveTraits: 'Practical, steady.', negativeTraits: 'Rigidity.' },
      5: { codeword: 'Freedom', wealth: 65, auspicious: 70, positiveTraits: 'Adventurous, adaptable.', negativeTraits: 'Restlessness.' },
      6: { codeword: 'Nourisher', wealth: 85, auspicious: 85, positiveTraits: 'Care, responsibility.', negativeTraits: 'Over-care, anxiety.' },
      7: { codeword: 'Seer', wealth: 50, auspicious: 60, positiveTraits: 'Intuition, study.', negativeTraits: 'Aloofness.' },
      8: { codeword: 'Authority', wealth: 90, auspicious: 90, positiveTraits: 'Power, business acumen.', negativeTraits: 'Materialism.' },
      9: { codeword: 'Completion', wealth: 80, auspicious: 80, positiveTraits: 'Compassion, philanthropy.', negativeTraits: 'Over-giving.' },
    },

    // --- NEW: CHINESE (Lo-Shu style 1..9) ---
    chinese: {
      1: { codeword: 'Initiative', wealth: 70, auspicious: 70, positiveTraits: 'Leadership, new beginnings.', negativeTraits: 'Impatience, isolation.' },
      2: { codeword: 'Harmony', wealth: 60, auspicious: 65, positiveTraits: 'Partnership, balance.', negativeTraits: 'Indecision.' },
      3: { codeword: 'Growth', wealth: 75, auspicious: 75, positiveTraits: 'Expansion, creativity.', negativeTraits: 'Scattering energy.' },
      4: { codeword: 'Foundation', wealth: 50, auspicious: 50, positiveTraits: 'Stability, diligence.', negativeTraits: 'Rigidity, obstacles.' },
      5: { codeword: 'Center', wealth: 65, auspicious: 65, positiveTraits: 'Adaptation, change.', negativeTraits: 'Instability.' },
      6: { codeword: 'Flow', wealth: 80, auspicious: 80, positiveTraits: 'Smoothness, good luck.', negativeTraits: 'Complacency.' },
      7: { codeword: 'Reflection', wealth: 55, auspicious: 60, positiveTraits: 'Introspection, analysis.', negativeTraits: 'Isolation.' },
      8: { codeword: 'Prosperity', wealth: 95, auspicious: 95, positiveTraits: 'Wealth, authority.', negativeTraits: 'Greed, excess.' },
      9: { codeword: 'Completion', wealth: 85, auspicious: 85, positiveTraits: 'Fulfillment, leadership.', negativeTraits: 'Burnout if overused.' },
    },
  },
  /**
   * Standalone definitions for Master and Karmic Debt numbers, used to enrich
   * the Pythagorean results when these special numbers are detected.
   */
  masters: {
    11: {
      title: 'Master Intuitive / The Visionary',
      description:
        'Represents heightened intuition, spiritual insight, and inspiration. This path is often marked by nervous tension and a struggle between the rational mind and psychic awareness. Success comes from trusting the inner voice.',
    },
    22: {
      title: 'Master Builder / The Architect',
      description:
        'The most powerful number for manifestation. Combines the grand vision of the 11 with the practicality of the 4, enabling the creation of lasting institutions and systems that benefit humanity. Carries immense pressure and potential.',
    },
    33: {
      title: 'Master Teacher / The Healer',
      description:
        'The most spiritually evolved number, focused on unconditional love, compassion, and healing. This path is dedicated to service and uplifting others, often through teaching and guidance. It is a path of great responsibility and personal sacrifice.',
    },
  },
  karmicDebts: {
    13: {
      title: 'Karmic Debt of Laziness',
      description:
        'Indicates a past life of indolence and taking shortcuts. In this life, success is only achieved through sustained, focused, and disciplined hard work. Obstacles will arise to test commitment.',
    },
    14: {
      title: 'Karmic Debt of Abused Freedom',
      description:
        'Indicates a past life of irresponsibility, overindulgence, and a failure to commit. This life will be filled with unexpected changes and temptations until the lesson of moderation, self-control, and stability is learned.',
    },
    16: {
      title: 'Karmic Debt of Abused Love/Ego',
      description:
        'Indicates a past life where love or relationships were treated with ego and dishonesty. This life involves a cycle of destruction and rebirth, where the ego is humbled, often through difficult relationships, to teach humility and spiritual connection.',
    },
    19: {
      title: 'Karmic Debt of Abused Power',
      description:
        'Indicates a past life of selfishness and the misuse of power, where the individual was self-serving and refused to be dependent on anyone. The lesson is to learn true independence while also learning to cooperate and accept help from others.',
    },
  },
} as const;
