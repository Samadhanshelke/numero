# Numero 🔢

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15.4.4-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.1.0-blue)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC)](https://tailwindcss.com/)

**Numero** is a comprehensive numerology analysis platform that provides deep insights through multiple numerological systems. Built with modern web technologies, it offers accurate calculations and interpretations using Chaldean, Pythagorean, and Kabbalah numerology systems.

## ✨ Features

- **Multi-System Analysis**: Comprehensive analysis using three major numerology systems:
  - **Chaldean Numerology**: Ancient Babylonian system with detailed compound number meanings
  - **Pythagorean Numerology**: Classical Western numerology with master number recognition
  - **Kabbalah Numerology**: Mystical Jewish tradition-based calculations

- **Rich Data Insights**: Each analysis provides:
  - Root and compound number calculations
  - Wealth creation potential scoring (0-100)
  - Auspiciousness ratings (0-100)
  - Positive and negative trait interpretations
  - Master number identification and descriptions

- **Modern Web Interface**: Built with Next.js 15, React 19, and Tailwind CSS 4
- **TypeScript Support**: Fully typed for better development experience
- **Responsive Design**: Works seamlessly across all devices
- **Fast Performance**: Optimized with Next.js Turbopack

## 🚀 Quick Start

### Prerequisites

- Node.js 18.0 or later
- npm, yarn, pnpm, or bun package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/indrajeetor/numero.git
   cd numero
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   # or
   bun install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   # or
   bun dev
   ```

4. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

### Available Scripts

Once installed, you can run these commands:

```bash
# Development
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues automatically
npm run format       # Format code with Prettier
npm run format:check # Check if code is properly formatted
npm run type-check   # Run TypeScript type checking
npm run check-all    # Run all checks (type-check + lint + format)
```

## 📖 Usage

### Basic Analysis

```typescript
import { analyzeNumerology } from './lib/numerology';

// Analyze any name or phrase
const result = analyzeNumerology("John Doe");

console.log(result.chaldean.codeword);    // "Leadership"
console.log(result.chaldean.wealth);      // 70
console.log(result.pythagorean.root);     // 9
console.log(result.kabbalah.positiveTraits); // "Achievement"
```

### Understanding the Results

Each analysis returns comprehensive data for all three systems:

- **Root Number**: The single-digit essence of the name
- **Compound Number**: The full numerical value before reduction
- **Codeword**: Key characteristic or theme
- **Wealth Score**: Potential for material success (0-100)
- **Auspiciousness**: Overall positive energy rating (0-100)
- **Traits**: Detailed positive and negative characteristics
- **Master Numbers**: Special spiritual significance (11, 22, 33)

## 🧮 Numerology Systems

### Chaldean System
The most ancient and mystically accurate system, using numbers 1-8 and providing detailed compound number interpretations up to 52.

### Pythagorean System
The most popular Western system, using numbers 1-9 with special recognition for master numbers 11, 22, and 33.

### Kabbalah System
Based on Hebrew mystical traditions, focusing on the spiritual aspects of numbers 1-9.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)
- **Frontend**: [React 19](https://reactjs.org/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Build Tool**: [Turbopack](https://turbo.build/pack)
- **Code Quality**: 
  - [ESLint 9](https://eslint.org/) for linting
  - [Prettier 3](https://prettier.io/) for code formatting
  - [TypeScript ESLint](https://typescript-eslint.io/) for TypeScript-specific rules

## 📁 Project Structure

```
numero/
├── src/
│   ├── app/                 # Next.js app directory
│   ├── components/          # React components
│   ├── lib/                 # Utility functions and numerology logic
│   └── types/               # TypeScript type definitions
├── public/                  # Static assets
├── docs/                    # Documentation
└── tests/                   # Test files
```

## 🤝 Contributing

We welcome contributions from the community! Please read our [Contributing Guide](CONTRIBUTING.md) to get started.

### Quick Contribution Steps

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📋 Roadmap

- [ ] **Web Interface**: Complete the React-based web application
- [ ] **API Endpoints**: RESTful API for numerology calculations
- [ ] **Database Integration**: Store and retrieve analysis history
- [ ] **User Accounts**: Personal dashboards and saved analyses
- [ ] **Advanced Features**: 
  - Birth date numerology
  - Compatibility analysis
  - Lucky number generators
  - Detailed reports and charts
- [ ] **Mobile App**: React Native mobile application
- [ ] **Internationalization**: Support for multiple languages
- [ ] **Premium Features**: Advanced interpretations and reports

## 🐛 Known Issues

- Currently in active development
- Web interface is being built
- Some advanced Chaldean interpretations are still being refined

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Ancient Chaldean, Pythagorean, and Kabbalistic numerological traditions
- The open source community for inspiration and tools
- Contributors who help make this project better

## 📞 Support

If you have questions, suggestions, or need help:

- 📧 **Email**: [Contact the maintainer](mailto:indrajeet@example.com)
- 🐛 **Issues**: [GitHub Issues](https://github.com/indrajeetor/numero/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/indrajeetor/numero/discussions)
- 📖 **Documentation**: [Wiki](https://github.com/indrajeetor/numero/wiki)

## 👨‍💻 About the Author

**Indrajeet** is a passionate developer and numerology enthusiast who combines ancient wisdom with modern technology.

### Connect with Indrajeet

- 🐦 **Twitter/X**: [@indrajeetor](https://x.com/indrajeetor)
- 📸 **Instagram**: [@indrajeetor](https://instagram.com/indrajeetor)
- 💼 **LinkedIn**: [indrajeetor](https://linkedin.com/in/indrajeetor)
- 🌐 **Website**: [indrajeet.dev](https://indrajeet.dev)
- 💻 **GitHub**: [@indrajeetor](https://github.com/indrajeetor)

### Why Numero?

As someone fascinated by the intersection of ancient wisdom and modern technology, I created Numero to make numerological insights accessible to everyone. This project represents years of research into traditional numerological systems, combined with modern web development practices to create a tool that's both accurate and user-friendly.

---

<div align="center">
  <strong>Made with ❤️ by <a href="https://github.com/indrajeetor">Indrajeet</a></strong>
  <br>
  <sub>⭐ Star this repo if you find it helpful!</sub>
</div>
