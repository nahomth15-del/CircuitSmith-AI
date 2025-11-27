# CLAUDE.md - AI Assistant Guide for CircuitSmith AI

**Last Updated:** 2025-11-27
**Project Status:** Pre-development / Planning Phase
**Target Hackathon:** AI Championship (LiquidMetal + Vultr)
**Deadline:** December 7, 2025

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Current Repository State](#current-repository-state)
3. [Planned Architecture](#planned-architecture)
4. [Development Workflow](#development-workflow)
5. [Technology Stack](#technology-stack)
6. [Key Conventions & Guidelines](#key-conventions--guidelines)
7. [File Structure](#file-structure)
8. [API Specifications](#api-specifications)
9. [Testing Strategy](#testing-strategy)
10. [Deployment Instructions](#deployment-instructions)
11. [Common Tasks](#common-tasks)

---

## Project Overview

**CircuitSmith AI** is an agentic AI engineer that converts hand-drawn or text-described electronic circuits into complete design packages including:
- Clean electronic schematics (editable SVG)
- Simulation results (transient/steady-state analysis)
- Bill of Materials (BOM) with component links
- PCB export files (Gerber/KiCad/Eagle compatible)
- Plain-English documentation and safety notes

**Primary Goals:**
1. Demonstrate core loop: image/description → schematic → simulation → BOM → explanation
2. Leverage Raindrop SmartComponents (SmartInference, SmartBuckets, SmartSQL, SmartMemory)
3. Integrate Vultr services (GPU for ML inference or Container for simulation)
4. Deploy functional backend on Raindrop with public URL

**Owner:** Nahom Hailemariam
**Project Type:** Hackathon MVP (7-10 day build timeline)

---

## Current Repository State

**Files Present:**
- `circuit_smith_ai_prd_build_pack.md` - Complete Product Requirements Document with architecture, API specs, and timeline
- `CLAUDE.md` - This file (AI assistant guide)

**Status:** Repository is in initial planning phase. No implementation code exists yet.

**Next Immediate Steps:**
1. Set up repository structure (frontend/, backend/, infrastructure/, docs/)
2. Initialize package.json files
3. Implement basic upload flow and API skeleton
4. Integrate Raindrop SmartComponents

---

## Planned Architecture

### High-Level System Design

```
┌─────────────────────┐
│  Browser React UI   │
│  (Tailwind CSS)     │
└──────────┬──────────┘
           │ HTTP/REST
           ▼
┌─────────────────────────────┐
│  Raindrop MCP Backend       │
│  (Node.js + Express)        │
└─────┬──────┬────────┬───────┘
      │      │        │
      ▼      ▼        ▼
┌──────────┐ ┌──────────┐ ┌──────────────┐
│SmartBuck-│ │SmartSQL  │ │SmartInference│
│ets       │ │(Projects)│ │(AI Models)   │
└──────────┘ └──────────┘ └──────┬───────┘
                                 │
                                 ▼
                          ┌──────────────┐
                          │  Vultr GPU   │
                          │  or Container│
                          └──────────────┘
```

### Component Responsibilities

**Frontend (React + Tailwind):**
- Single-page application with upload/text input interface
- SVG schematic viewer with pan/zoom
- Waveform visualization (canvas-based)
- Chat assistant for circuit explanations
- Project list and management UI

**Backend (Node.js/Express MCP Server):**
- REST API endpoints for convert, simulate, export
- Image preprocessing (perspective correction, binarization)
- Orchestration of SmartComponents
- Netlist generation and validation
- BOM generation from parts database

**Raindrop SmartComponents:**
- **SmartBuckets:** Store uploaded images, generated SVGs, netlists, exports
- **SmartSQL:** Store projects, users, components, simulations metadata
- **SmartMemory:** Cache user preferences and project patterns
- **SmartInference:** Primary AI inference endpoint for sketch→schematic and text→netlist

**Vultr Integration:**
- **Option A:** GPU instance hosting PyTorch sketch2schematic model
- **Option B:** Container/K8s running NGSpice or lightweight simulator

---

## Development Workflow

### Git Workflow

**Branch Strategy:**
- Work on feature branches with prefix `claude/`
- Branch naming: `claude/claude-md-migtvpvptmsfip8f-01LoEgXmDcv4NnaZMcDewXhf` (current)
- Always push to designated feature branch
- Create PRs for review before merging

**Commit Guidelines:**
- Use descriptive commit messages
- Focus on "why" rather than "what"
- Keep commits atomic and focused
- Example: "Add SmartBuckets integration for image uploads"

**Git Operations:**
```bash
# Always use -u flag for push
git push -u origin <branch-name>

# Retry on network failures (exponential backoff: 2s, 4s, 8s, 16s)
# Fetch specific branches
git fetch origin <branch-name>
```

### Development Timeline (7-Day Plan)

**Day 0 (Pre-work):**
- Set up Raindrop and Vultr accounts
- Create repository structure
- Collect 3 sample hand-drawn circuits

**Day 1:** Core backend & upload flow
**Day 2:** Inference integration (SmartInference/Vultr)
**Day 3:** Schematic rendering & project storage
**Day 4:** Simulation & BOM generation
**Day 5:** Chat assistant & UI polish
**Day 6:** End-to-end testing & demo video recording
**Day 7:** Final deployment & submission

---

## Technology Stack

### Frontend
- **Framework:** React 18+
- **Styling:** Tailwind CSS
- **Build Tool:** Vite or Create React App
- **State Management:** React Context or Zustand (lightweight)
- **HTTP Client:** Fetch API or Axios
- **Visualization:** SVG rendering, Canvas for waveforms

### Backend
- **Runtime:** Node.js (LTS version)
- **Framework:** Express.js
- **Type:** ES Modules (`"type": "module"`)
- **File Upload:** Multer
- **HTTP Client:** node-fetch
- **Image Processing:** OpenCV (via opencv4nodejs or Python subprocess)

### External Dependencies
- **Raindrop SDK:** For SmartComponents access
- **Vultr API:** For GPU/container orchestration
- **NGSpice/PySpice:** Circuit simulation (if using local approach)
- **Parts Database:** Local JSON or external API (Octopart, DigiKey)

### Development Tools
- **Package Manager:** npm or pnpm
- **Linting:** ESLint (standard config)
- **Formatting:** Prettier (if time permits)
- **Testing:** Jest for unit tests (stretch goal)

---

## Key Conventions & Guidelines

### Code Style

**General Principles:**
1. **Simplicity First:** Avoid over-engineering for MVP
2. **Mock Early:** Use mock data/responses to unblock frontend development
3. **Security:** No hardcoded credentials; use environment variables
4. **Error Handling:** Graceful degradation; return useful error messages

**JavaScript/Node.js:**
- Use ES6+ features (async/await, destructuring, arrow functions)
- Use `const` by default, `let` when reassignment needed
- Prefer async/await over callbacks or raw promises
- Use descriptive variable names (e.g., `schematicJson` not `sj`)

**React:**
- Functional components with hooks (no class components)
- Component file naming: PascalCase (e.g., `SchematicViewer.jsx`)
- Props destructuring in component signatures
- Keep components focused and single-purpose

**File Organization:**
- Group by feature/domain, not by file type
- Colocate related files (component + styles + tests)
- Use index files for cleaner imports

### API Design

**REST Principles:**
- Use proper HTTP methods (GET for reads, POST for writes)
- Return appropriate status codes (200, 201, 400, 404, 500)
- Include error messages in response body
- Use consistent response structure:

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

**Endpoint Naming:**
- Use lowercase with hyphens (not snake_case or camelCase)
- Plural nouns for collections: `/api/projects`
- Specific resources: `/api/project/:id`
- Actions as verbs: `/api/convert`, `/api/simulate`

### Security Considerations

**Input Validation:**
- Validate file types and sizes for uploads (max 10MB for images)
- Sanitize text inputs to prevent injection attacks
- Validate netlist syntax before simulation

**Authentication (Stretch Goal):**
- WorkOS integration for production
- For MVP: simple API key or session-based auth
- Never expose internal IDs or sensitive data

**Rate Limiting:**
- Limit API calls per user/IP (if time permits)
- Prevent abuse of expensive operations (simulation, inference)

### Error Handling

**Backend:**
```javascript
try {
  // Operation
} catch (error) {
  console.error('[ERROR]', error.message);
  return res.status(500).json({
    success: false,
    error: error.message || 'Internal server error'
  });
}
```

**Frontend:**
- Show user-friendly error messages
- Log detailed errors to console for debugging
- Provide retry mechanisms for network failures

---

## File Structure

### Planned Repository Structure

```
CircuitSmith-AI/
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   ├── src/
│   │   ├── App.jsx                    # Main application component
│   │   ├── main.jsx                   # Entry point
│   │   ├── components/
│   │   │   ├── Upload/
│   │   │   │   ├── ImageUpload.jsx
│   │   │   │   └── TextPrompt.jsx
│   │   │   ├── Schematic/
│   │   │   │   ├── SchematicViewer.jsx
│   │   │   │   └── SchematicRenderer.jsx
│   │   │   ├── Simulation/
│   │   │   │   ├── WaveformViewer.jsx
│   │   │   │   └── SimulationControls.jsx
│   │   │   ├── BOM/
│   │   │   │   └── BOMTable.jsx
│   │   │   ├── Chat/
│   │   │   │   └── AssistantChat.jsx
│   │   │   └── Projects/
│   │   │       └── ProjectList.jsx
│   │   ├── services/
│   │   │   └── api.js                 # API client wrapper
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   └── styles/
│   │       └── index.css
│   ├── package.json
│   └── vite.config.js (or similar)
│
├── backend/
│   ├── server.js                      # Main Express server
│   ├── routes/
│   │   ├── convert.js                 # /api/convert endpoint
│   │   ├── simulate.js                # /api/simulate endpoint
│   │   ├── projects.js                # /api/project endpoints
│   │   └── export.js                  # /api/export endpoint
│   ├── services/
│   │   ├── raindrop.js                # Raindrop SDK wrapper
│   │   ├── vultr.js                   # Vultr API client
│   │   ├── inference.js               # AI model integration
│   │   ├── simulation.js              # SPICE/simulation logic
│   │   └── bom-generator.js           # BOM creation logic
│   ├── utils/
│   │   ├── image-preprocessing.js     # OpenCV operations
│   │   ├── netlist-parser.js          # Parse/validate netlists
│   │   └── svg-generator.js           # Generate schematic SVGs
│   ├── data/
│   │   └── components.json            # Component database
│   ├── package.json
│   ├── .env.example                   # Example environment variables
│   └── README.md
│
├── infrastructure/
│   ├── raindrop-deploy.yml            # Raindrop deployment config
│   └── vultr-setup.md                 # Vultr setup instructions
│
├── docs/
│   ├── api-documentation.md           # API endpoint documentation
│   ├── demo-script.md                 # 3-minute demo video script
│   └── architecture-diagram.svg       # Visual system architecture
│
├── tests/
│   ├── unit/                          # Unit tests (stretch goal)
│   └── integration/                   # Integration tests (stretch goal)
│
├── .gitignore
├── README.md                          # User-facing project documentation
├── CLAUDE.md                          # This file (AI assistant guide)
├── circuit_smith_ai_prd_build_pack.md # Original PRD document
└── LICENSE
```

### Important Files

**Backend Entry Point (`backend/server.js`):**
- Express app initialization
- Middleware setup (CORS, body-parser, multer)
- Route registration
- Error handling middleware
- Server startup

**Frontend Entry Point (`frontend/src/main.jsx`):**
- React root rendering
- Global styles import
- Any global providers (context, state)

**Environment Variables (`.env`):**
```
PORT=8080
RAINDROP_API_KEY=xxx
RAINDROP_PROJECT_ID=xxx
VULTR_API_KEY=xxx
VULTR_INSTANCE_ID=xxx
NODE_ENV=development
```

---

## API Specifications

### Base URL
- Development: `http://localhost:8080/api`
- Production: `https://<raindrop-url>/api`

### Endpoints

#### 1. POST /api/convert
**Purpose:** Convert image or text to schematic

**Request:**
```
Content-Type: multipart/form-data
Body:
  - file: image (optional, jpeg/png, max 10MB)
  - prompt: string (optional, max 1000 chars)
  - user_id: string (required)
  - project_title: string (required)
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "project_id": "proj_1234567890",
    "schematic_url": "https://.../schematic.svg",
    "netlist": "R1 1 2 1k\nC1 2 0 10u\nV1 1 0 DC 5",
    "bom": [
      {
        "ref": "R1",
        "value": "1k",
        "suggested_part": "RES-1K-0603",
        "vendor_link": "https://..."
      }
    ],
    "status": "complete"
  },
  "error": null
}
```

**Error Response (400/500):**
```json
{
  "success": false,
  "data": null,
  "error": "Invalid file format. Only JPEG and PNG are supported."
}
```

#### 2. POST /api/simulate
**Purpose:** Run simulation on a netlist

**Request:**
```json
{
  "project_id": "proj_1234567890",
  "sim_profile": "blink" | "dc" | "ac" | "transient",
  "params": {
    "duration": "1s",
    "step": "1ms"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "sim_id": "sim_9876543210",
    "results_url": "https://.../waveform.png",
    "data": {
      "time": [0, 0.001, 0.002, ...],
      "signals": {
        "V(1)": [0, 0.5, 1.0, ...],
        "V(2)": [0, 0.3, 0.8, ...]
      }
    },
    "summary": {
      "pass": true,
      "notes": "LED blink frequency: ~1Hz. All voltages within safe range."
    }
  },
  "error": null
}
```

#### 3. GET /api/project/:id
**Purpose:** Fetch project metadata

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "proj_1234567890",
    "user_id": "user_123",
    "title": "555 Timer LED Blink",
    "schematic_url": "https://.../schematic.svg",
    "netlist": "...",
    "bom": [...],
    "created_at": "2025-11-27T12:00:00Z",
    "updated_at": "2025-11-27T13:30:00Z"
  },
  "error": null
}
```

#### 4. POST /api/export
**Purpose:** Generate export files (KiCad, Gerber, etc.)

**Request:**
```json
{
  "project_id": "proj_1234567890",
  "format": "kicad" | "netlist" | "gerber"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "export_url": "https://.../project.kicad_pcb",
    "format": "kicad",
    "size_bytes": 15234
  },
  "error": null
}
```

#### 5. GET /api/projects (List Projects)
**Purpose:** List all projects for a user

**Query Parameters:**
- `user_id`: string (required)
- `limit`: number (optional, default 20)
- `offset`: number (optional, default 0)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "projects": [...],
    "total": 42,
    "limit": 20,
    "offset": 0
  },
  "error": null
}
```

---

## Testing Strategy

### MVP Testing Approach
Given tight hackathon timeline, focus on:
1. **Manual Testing:** Test each endpoint with Postman/curl
2. **Happy Path Verification:** Ensure core user journeys work end-to-end
3. **Sample Data:** Use 3 known-good hand-drawn circuits for testing

### Test Cases (Manual Checklist)

**Upload & Convert:**
- [ ] Upload valid JPEG image → returns schematic
- [ ] Upload valid PNG image → returns schematic
- [ ] Upload invalid file type → returns 400 error
- [ ] Upload file > 10MB → returns 400 error
- [ ] Submit text prompt → returns schematic
- [ ] Submit empty request → returns 400 error

**Simulation:**
- [ ] Run simulation on valid netlist → returns waveform
- [ ] Run simulation on invalid netlist → returns error
- [ ] Verify waveform data matches expected behavior

**Project Management:**
- [ ] Create project → saves to SmartSQL
- [ ] Retrieve project by ID → returns correct data
- [ ] List all projects → returns paginated results
- [ ] Attempt to retrieve non-existent project → returns 404

**Export:**
- [ ] Export to KiCad format → generates valid file
- [ ] Export to netlist → generates valid SPICE netlist

### Automated Testing (Stretch Goal)
If time permits, add Jest tests for:
- Utility functions (netlist parser, BOM generator)
- API endpoint unit tests
- Frontend component tests

---

## Deployment Instructions

### Local Development Setup

**Prerequisites:**
- Node.js 18+ and npm
- Git
- Raindrop account with API credentials
- Vultr account (optional for MVP)

**Steps:**
```bash
# Clone repository
git clone <repo-url>
cd CircuitSmith-AI

# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm start

# Frontend setup (in new terminal)
cd frontend
npm install
npm run dev
```

### Raindrop Deployment

**Configuration File (`infrastructure/raindrop-deploy.yml`):**
```yaml
name: circuit-smith-backend
runtime: nodejs18
env:
  PORT: 8080
  NODE_ENV: production
  RAINDROP_API_KEY: ${RAINDROP_API_KEY}
  VULTR_API_KEY: ${VULTR_API_KEY}
build:
  - cd backend
  - npm install --production
start: node server.js
```

**Deployment Steps:**
```bash
# Using Raindrop CLI (example - verify actual commands)
raindrop deploy --config infrastructure/raindrop-deploy.yml
```

### Vultr Integration

**Option A - GPU Instance:**
1. Create Vultr GPU instance (NVIDIA T4 or similar)
2. Deploy PyTorch model for sketch2schematic
3. Expose REST endpoint
4. Configure backend to call Vultr endpoint

**Option B - Container:**
1. Create Docker image with NGSpice
2. Deploy to Vultr Kubernetes or Container service
3. Expose simulation endpoint
4. Configure backend to send netlists to container

### Environment Variables Checklist
- [ ] `RAINDROP_API_KEY` configured
- [ ] `RAINDROP_PROJECT_ID` configured
- [ ] `VULTR_API_KEY` configured (if using Vultr)
- [ ] `PORT` set appropriately
- [ ] `NODE_ENV=production` for production deploy

---

## Common Tasks

### Task: Add New API Endpoint

1. **Create route file:** `backend/routes/new-endpoint.js`
```javascript
import express from 'express';
const router = express.Router();

router.post('/new-endpoint', async (req, res) => {
  try {
    // Implementation
    res.json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
```

2. **Register in `server.js`:**
```javascript
import newEndpointRouter from './routes/new-endpoint.js';
app.use('/api', newEndpointRouter);
```

3. **Update API documentation:** Add endpoint spec to `docs/api-documentation.md`

### Task: Add New React Component

1. **Create component file:** `frontend/src/components/Category/ComponentName.jsx`
```javascript
export default function ComponentName({ prop1, prop2 }) {
  return (
    <div>
      {/* Implementation */}
    </div>
  );
}
```

2. **Import in parent component:**
```javascript
import ComponentName from './components/Category/ComponentName';
```

3. **Use component:**
```jsx
<ComponentName prop1={value1} prop2={value2} />
```

### Task: Integrate New SmartComponent

1. **Install/import Raindrop SDK** (if not already)
2. **Create service wrapper:** `backend/services/raindrop.js`
```javascript
export async function callSmartInference(prompt, options) {
  // Use Raindrop SDK to call SmartInference
  const response = await raindrop.smartInference({
    prompt,
    ...options
  });
  return response;
}
```

3. **Use in route handler:**
```javascript
import { callSmartInference } from '../services/raindrop.js';

const result = await callSmartInference(userPrompt, { model: 'gpt-4' });
```

### Task: Debug Upload Issues

**Common Issues:**
1. **File not received:** Check multer configuration and form-data encoding
2. **File size limit:** Increase multer limit or reduce client-side image
3. **SmartBuckets upload fails:** Verify API key and bucket permissions

**Debug Steps:**
```javascript
// Add logging in upload handler
console.log('[DEBUG] File received:', req.file);
console.log('[DEBUG] Body params:', req.body);
console.log('[DEBUG] Upload to bucket:', bucketKey);
```

### Task: Mock External Services for Development

**Mock SmartInference:**
```javascript
// backend/services/inference.js
const MOCK_MODE = process.env.MOCK_INFERENCE === 'true';

export async function convertSketchToSchematic(imageUrl) {
  if (MOCK_MODE) {
    return {
      netlist: 'R1 1 2 1k\nC1 2 0 10u',
      components: [/* ... */]
    };
  }

  // Real implementation
  return await callRealInference(imageUrl);
}
```

**Set in `.env`:**
```
MOCK_INFERENCE=true
```

### Task: Generate Sample Data

**Create test circuits:**
```javascript
// backend/utils/sample-data.js
export const sampleCircuits = [
  {
    name: '555 Timer LED Blink',
    netlist: 'R1 1 2 1k\nC1 2 0 100u\nU1 555...',
    description: 'Classic 555 astable multivibrator'
  },
  {
    name: 'Voltage Divider',
    netlist: 'R1 1 2 10k\nR2 2 0 10k\nV1 1 0 DC 9',
    description: 'Simple 2-resistor voltage divider'
  }
];
```

---

## Working with AI Assistants (Claude Code)

### Preferred Interaction Style

**When asking for implementation:**
1. Reference this CLAUDE.md file
2. Specify which component/layer (frontend/backend/service)
3. Indicate if you want mock or real implementation
4. Mention any SmartComponents or Vultr services to use

**Example Good Request:**
> "Implement the POST /api/convert endpoint in backend/routes/convert.js. Use SmartBuckets to store the uploaded image and mock the inference response for now. Follow the API spec in this CLAUDE.md file."

**Example Unclear Request:**
> "Build the convert thing"

### What to Expect

**AI Assistant Will:**
- Follow the architecture and conventions in this file
- Create files in the planned structure
- Use mock data when external services aren't set up
- Include error handling and logging
- Write comments explaining non-obvious logic
- Keep code simple (MVP-focused, avoid over-engineering)

**AI Assistant Should Ask About:**
- Ambiguous requirements not covered in PRD or CLAUDE.md
- Choice between multiple valid approaches
- External service credentials or configuration
- Whether to use real or mock implementations

### Common Commands

**Create initial project structure:**
> "Set up the repository structure as defined in CLAUDE.md, creating all directories and package.json files with the correct dependencies."

**Implement specific feature:**
> "Implement the image upload feature in the frontend. Create the ImageUpload component that sends files to POST /api/convert and displays the returned schematic URL."

**Add integration:**
> "Add SmartBuckets integration to the backend. Create a service wrapper in backend/services/raindrop.js for uploading and retrieving files."

**Debug issue:**
> "The upload endpoint returns 400. Debug the multer configuration and request handling in backend/routes/convert.js."

---

## Additional Resources

### External Documentation Links
- **Raindrop SmartComponents:** [Raindrop Docs](https://raindrop.ai/docs) (placeholder)
- **Vultr API:** [Vultr API Docs](https://www.vultr.com/api/)
- **NGSpice:** [NGSpice Manual](http://ngspice.sourceforge.net/docs.html)
- **KiCad File Formats:** [KiCad Docs](https://docs.kicad.org/)

### Reference Circuits
Store sample hand-drawn circuits in `docs/sample-circuits/`:
- `555-timer-led.jpg` - Basic 555 LED blink
- `voltage-divider.jpg` - Simple voltage divider
- `rc-filter.jpg` - RC low-pass filter

### Parts Database
Initial components for BOM generation (`backend/data/components.json`):
```json
{
  "resistors": [
    {
      "value": "1k",
      "tolerance": "5%",
      "package": "0603",
      "part_id": "RES-1K-0603",
      "vendor": "DigiKey",
      "price_usd": 0.10
    }
  ],
  "capacitors": [...],
  "ics": [...]
}
```

---

## Project Constraints & Priorities

### MVP Constraints
- **Time:** 7 days max for hackathon deadline
- **Scope:** Focus on core user journey, skip advanced features
- **Quality:** Functional demo over perfect code
- **Dependencies:** Minimize external dependencies to reduce setup complexity

### Priority Order (When Time is Limited)
1. **P0 (Must Have):** Upload image → display schematic → basic simulation
2. **P1 (Should Have):** BOM generation, project save/load, text input
3. **P2 (Nice to Have):** Chat assistant, waveform visualization polish
4. **P3 (Stretch):** Export to multiple formats, advanced simulation modes

### Technical Debt Acceptable for Hackathon
- Hardcoded test data instead of full database
- Mock inference instead of real ML model (if model training takes too long)
- Simple authentication or no auth (can add WorkOS post-hackathon)
- Basic error messages without detailed logging
- No automated tests (manual testing sufficient for demo)

### Do NOT Compromise On
- Core user journey must work end-to-end
- Raindrop SmartComponents integration must be real (not mocked)
- At least one Vultr service must be used
- Security basics (input validation, no exposed secrets)
- Demo must be recordable and submittable

---

## Troubleshooting

### Common Issues

**Issue: "Cannot find module" errors**
- **Solution:** Check that package.json type is "module" for ES modules
- Run `npm install` to ensure dependencies are installed

**Issue: CORS errors in frontend**
- **Solution:** Add CORS middleware to Express:
```javascript
import cors from 'cors';
app.use(cors({ origin: 'http://localhost:5173' }));
```

**Issue: SmartBuckets upload fails**
- **Solution:** Verify API key, check bucket permissions, ensure file size < limit

**Issue: Simulation returns no data**
- **Solution:** Validate netlist syntax, check SPICE engine logs, verify container is running

**Issue: Image upload hangs**
- **Solution:** Check multer configuration, verify file size limits, test with smaller image

---

## Success Criteria (Hackathon Acceptance)

### Functional Requirements
- [ ] Demo converts 3 different hand-drawn circuits to schematics in <10s each
- [ ] Simulation provides waveform or pass/fail for at least one circuit
- [ ] BOM generated with component IDs and vendor links (mock links OK)
- [ ] Projects saved to SmartSQL and retrievable
- [ ] At least one file stored in SmartBuckets
- [ ] At least one SmartInference call made successfully
- [ ] At least one Vultr service used (visible in logs or architecture)

### Deployment Requirements
- [ ] Backend deployed on Raindrop with public URL
- [ ] Frontend accessible and functional
- [ ] All environment variables configured
- [ ] Repository pushed to GitHub with clean README

### Demo Requirements
- [ ] 3-minute demo video recorded following script in PRD
- [ ] Video shows full user journey: upload → schematic → simulation → BOM
- [ ] Architecture diagram visible showing Raindrop + Vultr integration

---

## Contact & Support

**Project Owner:** Nahom Hailemariam
**Repository:** https://github.com/nahomth15-del/CircuitSmith-AI
**Hackathon:** AI Championship (LiquidMetal + Vultr)

For questions about:
- **Raindrop integration:** Refer to Raindrop documentation or support
- **Vultr setup:** Refer to Vultr API docs
- **Circuit simulation:** Consult NGSpice documentation
- **This project:** Open an issue in the GitHub repository

---

**Last Updated:** 2025-11-27
**Next Update:** After Day 1 implementation (repository structure setup)

---

*This CLAUDE.md file should be updated as the project evolves. Keep it synchronized with actual implementation decisions and architecture changes.*
