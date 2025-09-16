export interface BirthDetails {
    name: string;
    dateOfBirth: string;
    birthTime: string;
    birthLocation: string;
  }
  
  export interface KundaliDetails {
    rootNumber: number;
    destinyNumber: number;
    rashi: string;
    zodiacSign: string;
    vedicPatrika: string;
  }
  
  // Calculate root number (from name)
  export const calculateRootNumber = (name: string): number => {
    const nameNumbers = name.toLowerCase().split('').map(char => {
      const charCode = char.charCodeAt(0) - 96;
      return charCode >= 1 && charCode <= 26 ? charCode : 0;
    });
  
    const sum = nameNumbers.reduce((acc, num) => acc + num, 0);
    return reduceToSingleDigit(sum);
  };
  
  // Calculate destiny number (from date of birth)
  export const calculateDestinyNumber = (dateOfBirth: string): number => {
    const dateStr = dateOfBirth.replace(/-/g, '');
    const sum = dateStr.split('').reduce((acc, digit) => acc + parseInt(digit), 0);
    return reduceToSingleDigit(sum);
  };
  
  // Reduce number to single digit (1-9)
  const reduceToSingleDigit = (num: number): number => {
    if (num <= 9) return num;
    return reduceToSingleDigit(
      num.toString().split('').reduce((acc, digit) => acc + parseInt(digit), 0)
    );
  };
  
  // Get Rashi based on date of birth
  export const getRashi = (dateOfBirth: string): string => {
    const date = new Date(dateOfBirth);
    const month = date.getMonth() + 1;
    const day = date.getDate();
  
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Mesha (Aries)";
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Vrishabha (Taurus)";
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Mithuna (Gemini)";
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Karka (Cancer)";
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Simha (Leo)";
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Kanya (Virgo)";
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Tula (Libra)";
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Vrishchika (Scorpio)";
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Dhanu (Sagittarius)";
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Makara (Capricorn)";
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Kumbha (Aquarius)";
    return "Meena (Pisces)";
  };
  
  // Get Zodiac Sign
  export const getZodiacSign = (dateOfBirth: string): string => {
    const rashi = getRashi(dateOfBirth);
    return rashi.split('(')[1]?.replace(')', '') || '';
  };
  
  // Get Vedic Patrika (simplified version)
  export const getVedicPatrika = (rootNumber: number, destinyNumber: number): string => {
    const combinations = [
      { roots: [1, 5, 7], destinies: [3, 6, 9], result: "Very Auspicious" },
      { roots: [2, 4, 8], destinies: [1, 5, 7], result: "Auspicious" },
      { roots: [3, 6, 9], destinies: [2, 4, 8], result: "Moderate" },
      { roots: [1, 2, 3], destinies: [7, 8, 9], result: "Challenging" }
    ];
  
    const match = combinations.find(combo => 
      combo.roots.includes(rootNumber) && combo.destinies.includes(destinyNumber)
    );
  
    return match ? match.result : "Neutral";
  };
  
  // Main function to calculate all kundali details
  export const calculateKundali = (details: BirthDetails): KundaliDetails => {
    const rootNumber = calculateRootNumber(details.name);
    const destinyNumber = calculateDestinyNumber(details.dateOfBirth);
    const rashi = getRashi(details.dateOfBirth);
    const zodiacSign = getZodiacSign(details.dateOfBirth);
    const vedicPatrika = getVedicPatrika(rootNumber, destinyNumber);
  
    return {
      rootNumber,
      destinyNumber,
      rashi,
      zodiacSign,
      vedicPatrika
    };
  };