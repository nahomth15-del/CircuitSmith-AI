# Contributing to CircuitSmith AI

Thank you for your interest in contributing to CircuitSmith AI! This document provides guidelines and instructions for contributing.

## 🤝 How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/nahomth15-del/CircuitSmith-AI/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Your environment (OS, browser, Node version)

### Suggesting Features

1. Check existing issues and PRs first
2. Create an issue with:
   - Clear use case
   - Why this feature would be useful
   - Proposed implementation (if you have ideas)

### Code Contributions

1. **Fork the repository**
   ```bash
   git clone https://github.com/nahomth15-del/CircuitSmith-AI.git
   cd CircuitSmith-AI
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the existing code style
   - Add comments for complex logic
   - Update documentation if needed

4. **Test your changes**
   ```bash
   # Backend
   cd backend
   npm install
   npm start

   # Frontend
   cd frontend
   npm install
   npm run dev
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "Add feature: your feature description"
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Select your feature branch
   - Describe your changes clearly

## 📝 Code Style Guidelines

### JavaScript/React

- Use ES6+ syntax
- Use functional components with hooks
- Keep components small and focused
- Use meaningful variable names
- Add PropTypes or TypeScript types

**Example:**
```javascript
// Good
function SchematicViewer({ schematicSVG, netlist }) {
  const [showNetlist, setShowNetlist] = useState(false);
  // ...
}

// Avoid
function comp({ data }) {
  const [x, setX] = useState(false);
  // ...
}
```

### CSS

- Use semantic class names
- Follow BEM naming convention when applicable
- Group related styles together
- Comment complex styling decisions

**Example:**
```css
/* Good */
.schematic-viewer {
  /* container styles */
}

.schematic-viewer__header {
  /* header styles */
}

/* Avoid */
.sv { /* unclear what this is */ }
```

### Backend

- Use async/await instead of callbacks
- Add error handling
- Log important operations
- Validate inputs

**Example:**
```javascript
// Good
app.post('/api/convert', async (req, res) => {
  try {
    const result = await processCircuit(req.body);
    res.json(result);
  } catch (error) {
    console.error('[CONVERT ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});
```

## 🏗️ Project Structure

```
circuit-smith-ai/
├── backend/              # Express API server
│   ├── server.js        # Main server file
│   └── package.json
├── frontend/            # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # Entry point
│   ├── public/
│   └── package.json
├── docs/                # Documentation
└── infrastructure/      # Deployment configs
```

## 🧪 Testing

Currently, the MVP focuses on functionality. Testing infrastructure is coming soon.

**Planned:**
- Unit tests with Jest
- Component tests with React Testing Library
- API tests with Supertest
- E2E tests with Playwright

Want to help set up testing? That would be a great contribution!

## 📚 Documentation

When contributing:

1. **Update README.md** if adding features
2. **Add JSDoc comments** for complex functions
3. **Update API docs** if changing endpoints
4. **Add examples** for new functionality

Example JSDoc:
```javascript
/**
 * Generate a Bill of Materials from a netlist
 * @param {string} netlist - SPICE-format netlist
 * @returns {Array<Object>} Array of BOM items with ref, value, footprint, etc.
 */
function generateBOM(netlist) {
  // ...
}
```

## 🎯 Priority Areas for Contribution

We'd especially love help with:

1. **ML Model Integration**
   - Implement real sketch-to-schematic model
   - Image preprocessing with OpenCV
   - Model training pipeline

2. **Advanced Simulation**
   - Integrate NGSpice or similar
   - Add AC/DC/transient analysis
   - Parameter sweeps

3. **PCB Export**
   - Gerber file generation
   - Auto-routing algorithms
   - DRC (Design Rule Checking)

4. **Testing**
   - Set up test infrastructure
   - Write unit tests
   - Add E2E tests

5. **Mobile Support**
   - Responsive design improvements
   - Touch interactions
   - Mobile camera integration

## 🐛 Found a Security Issue?

Please **do not** create a public issue. Instead:
1. Email the maintainer directly
2. Describe the vulnerability
3. Wait for a response before disclosure

## 💬 Communication

- **GitHub Issues:** Bug reports and feature requests
- **Pull Requests:** Code contributions
- **Discussions:** General questions and ideas

## 📜 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Give credit where due

## ⚖️ License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## 🙏 Thank You!

Every contribution, no matter how small, helps make CircuitSmith AI better for everyone!

**Happy coding!** ⚡
