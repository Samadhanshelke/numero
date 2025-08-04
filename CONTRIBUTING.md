# Contributing to Numero 🤝

Thank you for your interest in contributing to Numero! We welcome contributions from developers of all skill levels. This guide will help you get started with contributing to our numerology analysis platform.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Submitting Changes](#submitting-changes)
- [Reporting Issues](#reporting-issues)
- [Feature Requests](#feature-requests)
- [Community](#community)

## 📜 Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. We are committed to providing a welcoming and inspiring community for all.

### Our Standards

- **Be respectful**: Treat everyone with respect and kindness
- **Be inclusive**: Welcome newcomers and help them learn
- **Be collaborative**: Work together and share knowledge
- **Be constructive**: Provide helpful feedback and suggestions
- **Be patient**: Remember that everyone is learning

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (18.0 or later)
- **Git**
- A code editor (we recommend VS Code)
- Basic knowledge of TypeScript, React, and Next.js

### First-time Setup

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/numero.git
   cd numero
   ```
3. **Add the upstream remote**:
   ```bash
   git remote add upstream https://github.com/indrajeetor/numero.git
   ```
4. **Install dependencies**:
   ```bash
   npm install
   ```
5. **Start the development server**:
   ```bash
   npm run dev
   ```

## 🛠️ How to Contribute

### Types of Contributions

We welcome various types of contributions:

- 🐛 **Bug fixes**
- ✨ **New features**
- 📚 **Documentation improvements**
- 🎨 **UI/UX enhancements**
- 🧪 **Tests**
- 🔧 **Performance optimizations**
- 🌐 **Translations**

### Areas Where We Need Help

- **Numerology Accuracy**: Improving calculation algorithms
- **User Interface**: Making the app more intuitive and beautiful
- **Documentation**: Writing guides and API documentation
- **Testing**: Adding comprehensive test coverage
- **Performance**: Optimizing for speed and efficiency
- **Accessibility**: Making the app usable for everyone

## 💻 Development Setup

### Project Structure

```
numero/
├── src/
│   ├── app/                 # Next.js app router pages
│   ├── components/          # Reusable React components
│   │   ├── ui/             # Basic UI components
│   │   └── features/       # Feature-specific components
│   ├── lib/                # Utility functions and core logic
│   │   ├── numerology/     # Numerology calculation algorithms
│   │   └── utils/          # Helper functions
│   ├── types/              # TypeScript type definitions
│   └── styles/             # Global styles and Tailwind config
├── public/                 # Static assets
├── docs/                   # Documentation files
└── tests/                  # Test files
```

### Environment Setup

1. **Copy environment variables**:
   ```bash
   cp .env.example .env.local
   ```

2. **Configure your editor** (VS Code recommended):
   - Install the recommended extensions (see `.vscode/extensions.json`)
   - Use the provided settings (see `.vscode/settings.json`)

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check if code is properly formatted
- `npm run type-check` - Run TypeScript type checking
- `npm run check-all` - Run all checks (type-check + lint + format)
- `npm run test` - Run tests (when implemented)
- `npm run test:watch` - Run tests in watch mode (when implemented)

## 📏 Coding Standards

### TypeScript Guidelines

- **Use TypeScript**: All new code should be written in TypeScript
- **Strict typing**: Avoid `any` types, use proper type definitions
- **Interface over type**: Prefer interfaces for object shapes
- **Export types**: Make reusable types available for import

```typescript
// ✅ Good
interface UserAnalysis {
  name: string;
  chaldean: SystemResult;
  pythagorean: SystemResult;
  kabbalah: SystemResult;
}

// ❌ Avoid
const analysis: any = getAnalysis();
```

### React Guidelines

- **Functional components**: Use function components with hooks
- **Custom hooks**: Extract reusable logic into custom hooks
- **Props interface**: Define clear interfaces for component props
- **Default exports**: Use default exports for components

```typescript
// ✅ Good
interface AnalysisCardProps {
  result: SystemResult;
  system: 'chaldean' | 'pythagorean' | 'kabbalah';
}

export default function AnalysisCard({ result, system }: AnalysisCardProps) {
  return <div>{/* component content */}</div>;
}
```

### Styling Guidelines

- **Tailwind CSS**: Use Tailwind classes for styling
- **Component variants**: Use class variance authority (cva) for component variants
- **Responsive design**: Ensure all components work on mobile and desktop
- **Dark mode**: Support both light and dark themes

### Code Formatting

We use **Prettier** for consistent code formatting. The configuration is defined in `.prettierrc`:

- **Semi-colons**: Always use semicolons
- **Quotes**: Single quotes for strings, JSX attributes
- **Print width**: 80 characters
- **Tab width**: 2 spaces
- **Trailing commas**: ES5 compatible
- **Bracket spacing**: Always add spaces in object literals

**Before submitting code:**
```bash
# Format your code
npm run format

# Check if formatting is correct
npm run format:check

# Run all quality checks
npm run check-all
```

**Editor Setup:**
- Install the Prettier extension for your editor
- Enable "Format on Save" for automatic formatting
- Use the provided `.prettierrc` configuration

### File Naming Conventions

- **Components**: PascalCase (`AnalysisCard.tsx`)
- **Utilities**: camelCase (`numerologyUtils.ts`)
- **Constants**: UPPER_SNAKE_CASE (`NUMEROLOGY_SYSTEMS.ts`)
- **Types**: PascalCase (`NumerologyTypes.ts`)

## 🧪 Testing Guidelines

### Test Structure

- **Unit tests**: Test individual functions and components
- **Integration tests**: Test component interactions
- **E2E tests**: Test complete user workflows

### Writing Tests

```typescript
// Example component test
import { render, screen } from '@testing-library/react';
import AnalysisCard from './AnalysisCard';

describe('AnalysisCard', () => {
  it('displays the correct codeword', () => {
    const mockResult = {
      codeword: 'Leadership',
      wealth: 70,
      // ... other properties
    };
    
    render(<AnalysisCard result={mockResult} system="chaldean" />);
    expect(screen.getByText('Leadership')).toBeInTheDocument();
  });
});
```

### Test Coverage

- Aim for 80%+ test coverage
- Focus on critical numerology calculation functions
- Test edge cases and error conditions

## 📤 Submitting Changes

### Branch Naming

Use descriptive branch names with prefixes:

- `feature/add-birth-date-analysis`
- `fix/chaldean-calculation-bug`
- `docs/update-contributing-guide`
- `refactor/numerology-utils`

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
feat: add Kabbalah numerology system
fix: correct Chaldean compound number calculation
docs: update API documentation
style: format code with prettier
refactor: extract numerology utilities
test: add tests for Pythagorean system
```

### Pull Request Process

1. **Update your fork**:
   ```bash
   git checkout main
   git pull upstream main
   git push origin main
   ```

2. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes** following our coding standards

4. **Test your changes**:
   ```bash
   npm run format        # Format your code
   npm run check-all     # Run all quality checks
   npm run test          # Run tests (when available)
   ```

5. **Commit your changes**:
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

6. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request** on GitHub

### Pull Request Guidelines

- **Clear title**: Use a descriptive title
- **Detailed description**: Explain what changes you made and why
- **Link issues**: Reference any related issues
- **Screenshots**: Include screenshots for UI changes
- **Tests**: Ensure all tests pass
- **Documentation**: Update documentation if needed

### Pull Request Template

```markdown
## Description
Brief description of changes made.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Code refactoring

## Testing
- [ ] Tests pass locally
- [ ] Added new tests for changes
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots here.

## Related Issues
Closes #123
```

## 🐛 Reporting Issues

### Before Reporting

1. **Search existing issues** to avoid duplicates
2. **Check the documentation** for known solutions
3. **Try the latest version** to see if the issue is resolved

### Issue Template

When reporting bugs, please include:

- **Environment details** (OS, Node.js version, browser)
- **Steps to reproduce** the issue
- **Expected behavior** vs actual behavior
- **Screenshots or code samples** if applicable
- **Error messages** or console logs

### Bug Report Example

```markdown
**Bug Description**
Chaldean numerology calculation returns incorrect compound number for names with special characters.

**Steps to Reproduce**
1. Enter "Mary-Jane" in the analysis input
2. Click analyze
3. Check Chaldean compound number

**Expected Result**
Compound number should be 25

**Actual Result**
Compound number shows as 23

**Environment**
- OS: Windows 11
- Browser: Chrome 120
- Node.js: 18.17.0
```

## 💡 Feature Requests

We love hearing about new feature ideas! When suggesting features:

1. **Check existing requests** to avoid duplicates
2. **Explain the use case** and why it's valuable
3. **Provide examples** of how it would work
4. **Consider the scope** and complexity

### Feature Request Template

```markdown
**Feature Description**
A clear description of the feature you'd like to see.

**Use Case**
Explain why this feature would be valuable.

**Proposed Solution**
Describe how you think this feature should work.

**Alternatives Considered**
Any alternative solutions you've thought about.

**Additional Context**
Screenshots, mockups, or examples.
```

## 🌟 Recognition

Contributors who make significant contributions will be:

- **Added to the README** in the contributors section
- **Mentioned in release notes** for their contributions
- **Given credit** in documentation they help create

## 💬 Community

### Getting Help

- **GitHub Discussions**: Ask questions and share ideas
- **Issues**: Report bugs and request features
- **Email**: Contact the maintainer directly

### Communication Guidelines

- **Be respectful**: Treat everyone with kindness
- **Be clear**: Provide context and details
- **Be patient**: Maintainers are volunteers
- **Search first**: Check if your question has been answered

## 📚 Resources

### Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### Numerology Resources

- [Chaldean Numerology Guide](docs/chaldean-numerology.md)
- [Pythagorean Numerology Guide](docs/pythagorean-numerology.md)
- [Kabbalah Numerology Guide](docs/kabbalah-numerology.md)

## 🙏 Thank You

Thank you for contributing to Numero! Your efforts help make numerological wisdom accessible to everyone. Every contribution, no matter how small, makes a difference.

---

**Questions?** Feel free to reach out to [@indrajeetor](https://github.com/indrajeetor) or open a discussion on GitHub.
