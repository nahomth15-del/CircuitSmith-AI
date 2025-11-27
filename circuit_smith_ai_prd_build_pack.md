# CircuitSmith AI — PRD & Hackathon Build Pack

**One-line:** CircuitSmith AI is an agentic AI engineer that converts hand-drawn or described electronic circuits into schematics, runs a fast simulation, generates BOMs and PCB files, and produces plain-English documentation — all deployed on Raindrop and leveraging Vultr compute.

**Owner:** Nahom Hailemariam
**Hackathon:** AI Champion Ship (LiquidMetal + Vultr)
**Deadline (hackathon):** Dec 7, 2025

---

## Table of Contents
1. Overview & Goals
2. Success metrics & judging alignment
3. MVP scope
4. Detailed feature list (MVP + stretch)
5. User journeys & UX flows
6. UI/UX wireframes (text + simple ASCII mockups)
7. Architecture & system diagram (text + ASCII)
8. Raindrop SmartComponents & Vultr mapping
9. Data model
10. Backend API spec (REST) with example payloads
11. Raindrop MCP server code skeleton (Node.js example)
12. GitHub starter repo structure & sample files
13. Timeline (Day-by-day, 7–10 day plan)
14. 3-minute demo video script
15. Deployment checklist & acceptance tests
16. Next steps & priorities

---

## 1. Overview & Goals
**Problem:** Hobbyists, students, and makers spend hours translating rough ideas or sketches into working electronic circuits and PCBs. Existing tooling is fragmented: schematic capture, simulation, BOM management, and PCB export often require manual steps and domain knowledge.

**Solution:** CircuitSmith AI provides a single conversational agent and web UI that accepts a photo of a hand-drawn circuit or a natural-language description and returns:
- Clean electronic schematic (editable)
- Simulation results (basic transient/steady-state checks)
- BOM with component links and cost estimates
- PCB export-ready files (Gerber or simple Eagle/KiCad export)
- Step-by-step human-readable explanation and safety notes

**Primary Goals for Hackathon MVP:**
1. Demonstrate the core loop: image/description → schematic → simulation → BOM → explanation.
2. Use Raindrop SmartComponents meaningfully (SmartInference for sketch→schematic, SmartBuckets for assets, SmartSQL for projects, SmartMemory for user prefs).
3. Integrate at least one Vultr service (GPU or Container) to perform ML inference or simulation.
4. Deploy backend on Raindrop and show the working public URL and code repo.

---

## 2. Success Metrics & Judge Alignment
**Functional metrics (MVP):**
- Demo can convert 3 different hand-drawn circuits to working schematics in < 10s each.
- Provide a simulated waveform or pass/fail for a simple behavior (e.g., LED blink, RC charge curve).
- Generate a BOM with component identifiers and one-click link to a vendor (mock links acceptable).

**Judging alignment:**
- **Raindrop SmartComponents:** Use SmartInference for conversion and simulation calls; SmartBuckets for storing uploads; SmartSQL for user projects; SmartMemory for preferences.
- **Vultr Usage:** Vultr GPU/container to run the sketch2schematic model or to run a fast SPICE-like simulation container.
- **Launch readiness:** Auth (WorkOS optional), public deploy, and a clear 3-minute demo.

---

## 3. MVP Scope
Keep scope tight. MVP features:
1. Single-page web app with upload or text input and a "Convert" button.
2. Backend flow: receive image/text → send to SmartInference (or Vultr-hosted model) → parse → generate netlist and schematic JSON.
3. Lightweight simulator: run a pre-built simple SPICE engine inside a Vultr container (or use JS-based simulation library for the demo) to show behavior.
4. BOM generator: map components in netlist to a small parts database and output CSV.
5. UI to view schematic (SVG) and waveform (canvas) and download Gerber/KiCad netlist (or simplified files).
6. Save projects to SmartBuckets/SmartSQL and recall via a simple project list.

**Out-of-scope (for hackathon):** Full PCB routing, advanced multi-stage simulation, production-grade cost aggregation.

---

## 4. Detailed Feature List
### MVP Features (Day 1–7 focus)
- Upload image (phone photo) or paste text description.
- Automatic preprocessing: perspective correction + binarization.
- Sketch→schematic conversion (SmartInference or Vultr model).
- Render schematic as vector SVG with editable labels.
- Generate netlist and run a quick simulation for key signals.
- Generate a minimal BOM (component ref, value, suggested part ID).
- Export simple KiCad/EAGLE-compatible netlist (text file).
- Project save/load (SmartBuckets/SmartSQL).
- Simple chat panel where user can ask "Why is the LED not blinking?" and AI returns explanation.

### Stretch Features (if time allows)
- PCB Gerber export with simple auto-routing using existing tools.
- Rich part pricing aggregation via public APIs.
- On-device inference for image preprocessing.
- Multiple simulation modes and param sweeps.

---

## 5. User Journeys & UX Flows
### Journey A — Quick Photo → Circuit
1. User clicks "New Project" → uploads phone photo of hand-drawn circuit.
2. Client uploads image to Raindrop SmartBuckets and calls backend `/api/convert`.
3. Backend uses SmartInference (or Vultr GPU) to produce a netlist + schematic JSON.
4. Frontend displays rendered SVG schematic and prompts to run simulation.
5. User clicks "Simulate" → quick waveform appears and AI text explains results.
6. User exports BOM and netlist.

### Journey B — Describe Circuit with Text
1. User types: "Make a 555 timer that blinks an LED once per second."
2. Backend sends prompt to SmartInference with a structured template to generate netlist.
3. Continue as above.

---

## 6. UI/UX Wireframes
**Design principles:** clean, engineering aesthetic (dark console-like theme optional), large camera upload CTA, single-pane conversion flow, real-time status indicators.

### Main Screens (text descriptions)
- **Landing / New Project:** Upload photo or choose "Describe in text." Quick examples shown (555 LED, voltage divider, op-amp follower).
- **Workbench (single-page):** Left pane: schematic viewer (SVG with pan/zoom). Right pane: controls (Simulate, Export, BOM), project list, and chat assistant.
- **Simulation view:** overlay waveform viewer with play/pause and a tabular readings area.

### ASCII Mockup — Workbench (very simplified)
```
+---------------------------------------------------------------+
| CircuitSmith AI               [Project: 555_blink] [Save] [Run]
+----------------+----------------------------------------------+
| Upload / Tools  |  [SVG schematic viewer]                     |
|  - Upload Photo |                                               |
|  - Text prompt  |                                               |
|  - Examples     |                                               |
+-----------------+---------------------------------------------+
| Chat Assistant: "Why not blinking?"  | Simulation: [waveform]     |
+---------------------------------------------------------------+
```

---

## 7. Architecture & System Diagram
**High-level components:**
- Frontend (React + Tailwind) — hosted on Netlify or Raindrop static hosting
- Raindrop backend (MCP server) — Node.js or Python server running on Raindrop
- SmartComponents used: SmartBuckets (uploads), SmartSQL (projects), SmartInference (LLM & sketch2schem calls), SmartMemory (user prefs)
- Vultr services: GPU instance (for running heavier models) OR Container for lightweight SPICE engine
- External libs: OpenCV (image preprocessing), a small JS SPICE or Python NGSpice container (for simulation), parts DB (local JSON)

### ASCII Architecture Diagram
```
[Browser React UI]
     |----upload image---->
[Raindrop MCP Backend] -- stores file --> [SmartBuckets]
     |--call SmartInference--> [Raindrop SmartInference / Vultr GPU]
     |--returns netlist & schematic JSON-->
[Backend] --run quick sim--> [Vultr container running JS/Python SPICE]
     |--store project meta--> [SmartSQL]
     |--serve UI data & files--> [Browser]
```

---

## 8. Raindrop SmartComponents & Vultr Mapping
- **SmartBuckets**: store uploaded images, generated SVGs, netlists, exports (KiCad files).
- **SmartSQL**: store project metadata, user projects, BOM tables, part mappings.
- **SmartMemory**: store user preferences and repeated project patterns for faster prototyping.
- **SmartInference**: primary inference endpoint used either to call hosted sketch2schem model or to orchestrate calls (image -> OCR -> netlist). Use Claude Code or Gemini CLI to orchestrate MCP building.

**Vultr Integration Options:**
- **Vultr GPU instance**: host a PyTorch sketch2schematic model or text-to-netlist pipeline. Called via REST from Raindrop backend.
- **Vultr Container / Kubernetes**: host NGSpice or a lightweight simulator to run netlist and return results.

---

## 9. Data Model
**Tables (SmartSQL conceptual):**
- `users` (id, name, email, created_at)
- `projects` (id, user_id, title, bucket_key, schematic_json, netlist, bom_csv, created_at)
- `components` (component_id, footprint, value, default_part_id, vendor_link)
- `simulations` (id, project_id, sim_type, params_json, results_json, created_at)

**File storage (SmartBuckets):**
- `uploads/{user_id}/{project_id}/photo.jpg`
- `outputs/{user_id}/{project_id}/schematic.svg`
- `exports/{user_id}/{project_id}/netlist.net`

---

## 10. Backend API Spec (REST)
> Base path: `/api`

### `POST /api/convert` — Convert image or text to schematic
**Request**
```
Content-Type: multipart/form-data
body: {
  file: image (optional),
  prompt: string (optional),
  user_id: string,
  project_title: string
}
```
**Response**
```
200 OK
{
  project_id: string,
  schematic_url: "https://.../schematic.svg",
  netlist: "string",
  bom: [{ref, value, suggested_part}],
  status: "complete" | "processing"
}
```

### `POST /api/simulate` — Run simulation on a netlist
**Request**
```
{ project_id: string, sim_profile: "blink" | "dc" | custom_params }
```
**Response**
```
{ sim_id, results_url, summary: { pass: true/false, notes: "..." } }
```

### `GET /api/project/:id` — Fetch project metadata
**Response**
```
{ id, title, schematic_url, netlist, bom, created_at }
```

### `POST /api/export` — Request export (KiCad/netlist/gerber)
**Request**
```
{ project_id, format: "kicad" | "netlist" }
```
**Response**
```
{ export_url }
```

---

## 11. Raindrop MCP Server Code Skeleton (Node.js + Express)
> Note: This is a skeleton; replace authentication and keys with secure env vars.

```javascript
// server.js (Raindrop MCP style)
import express from 'express';
import multer from 'multer';
import fetch from 'node-fetch';
import fs from 'fs/promises';

const app = express();
const upload = multer({ dest: '/tmp/uploads' });

app.post('/api/convert', upload.single('file'), async (req, res) => {
  const userId = req.body.user_id;
  const prompt = req.body.prompt;
  const file = req.file;

  // 1) upload to SmartBuckets (pseudo-code)
  // await raindrop.smartbuckets.upload(bucketName, key, fs.createReadStream(file.path))

  // 2) call SmartInference or Vultr
  // Example: call your inference endpoint with file URL or base64

  // 3) store metadata in SmartSQL

  // For hackathon, we mock result quickly:
  const mock = {
    project_id: 'proj_' + Date.now(),
    schematic_url: 'https://example.com/schematic.svg',
    netlist: 'R1 1 2 1k\nC1 2 0 10u',
    bom: [{ ref: 'R1', value: '1k', part: 'RES-1K-0603' }],
    status: 'complete'
  };

  return res.json(mock);
});

app.post('/api/simulate', express.json(), async (req, res) => {
  const { project_id, sim_profile } = req.body;
  // Call Vultr container / local JS sim
  const result = { sim_id: 'sim_' + Date.now(), results_url: 'https://example.com/sim.png', summary: { pass: true, notes: 'LED blink looks OK' } };
  return res.json(result);
});

app.listen(process.env.PORT || 8080, () => console.log('Server started'));
```

**Notes:** Replace `raindrop.smartbuckets.upload` with actual Raindrop SDK calls. Use Claude Code or Gemini CLI to scaffold MCP server more automatically if required by hackathon rules.

---

## 12. GitHub Starter Repo Structure (suggested)
```
circuit-smith/
├─ frontend/
│  ├─ public/
│  ├─ src/
│  │  ├─ App.jsx
│  │  ├─ components/
│  │  └─ styles/
│  └─ package.json
├─ backend/
│  ├─ server.js
│  ├─ package.json
│  └─ README.md
├─ infrastructure/
│  └─ raindrop-deploy.yml
├─ docs/
│  └─ demo-script.md
└─ README.md
```

**Example package.json (backend)**
```json
{
  "name":"circuit-smith-backend",
  "version":"0.1.0",
  "type":"module",
  "dependencies":{
    "express":"^4.18.2",
    "multer":"^1.4.5",
    "node-fetch":"^3.3.1"
  },
  "scripts":{
    "start":"node server.js"
  }
}
```

---

## 13. Timeline — 7-Day Hacker Plan (Aggressive Solo Plan)
**Goal:** working public demo + 3-minute video

**Day 0 (Pre-work before hackathon starts / day 0)**
- Claim credits, set up Raindrop account, get Vultr access
- Create repo and basic file structure
- Collect sample hand-drawn circuits (3 types)

**Day 1 — Core backend & upload flow**
- Implement `/api/convert` skeleton
- Integrate Raindrop SmartBuckets for uploads
- Build basic frontend upload page

**Day 2 — Inference integration**
- Wire up SmartInference or Vultr endpoint (mock first, then real)
- Implement simple sketch preprocessing (OpenCV script)
- Return basic netlist and schematic JSON

**Day 3 — Schematic rendering & project storage**
- Render SVG schematic from schematic JSON
- Implement SmartSQL project save/load
- Add simple UI to view projects

**Day 4 — Simulation & BOM**
- Hook up simulation (JS or Vultr container NGSpice)
- Create BOM generator (map netlist to parts DB)
- Implement export endpoints

**Day 5 — Chat assistant & polish**
- Add chat assistant using LLM for explanations (SmartInference)
- Styling and UX polish
- Prepare test scripts for demo

**Day 6 — Testing & video shoot**
- End-to-end tests, fix bugs
- Record 3-minute demo video (script below)

**Day 7 — Finalize deploy & submit**
- Final deployment on Raindrop
- Publish repo and demo video
- Submit to hackathon

---

## 14. 3-Minute Demo Video Script (Optimized for Judges)
**Total length:** 3:00

**00:00–00:10 — Hook (visual wow)**
- Quick montage: hand-drawn sketch -> AI-generated schematic -> simulation waveform
- On-screen text: "Turn your sketch into a working circuit in seconds"

**00:10–00:40 — Problem statement**
- 1-liner: "CircuitSmith solves the tedious hand->tool workflow for makers and students."
- Show fragmented manual steps (sketch, redraw, find parts, simulate)

**00:40–01:30 — Live demo (core loop)**
- Upload a phone photo of a hand-drawn 555 blink circuit
- Show backend processing status
- Display generated schematic SVG
- Click "Simulate" and show waveform; AI explains "LED blinks at ~1Hz because..."

**01:30–02:10 — Additional features**
- Show BOM generation and export
- Show project saved in SmartSQL and reopened
- Show text prompt flow: "Design a voltage divider that halves 9V" → instant netlist

**02:10–02:40 — Tech callouts**
- Short bullet list overlay: Raindrop SmartInference / SmartBuckets / SmartSQL, Vultr GPU for inference/sim
- Quick architect diagram screenshot

**02:40–03:00 — Close & CTA**
- Closing: "CircuitSmith AI — engineer with you. Repo & demo link below."
- Call to action: try it, feedback, and link to submission

---

## 15. Deployment Checklist & Acceptance Tests
- [ ] Frontend reachable at public URL
- [ ] `POST /api/convert` accepts image, returns schematic JSON
- [ ] Saved project retrievable via `GET /api/project/:id`
- [ ] `POST /api/simulate` returns waveform image or JSON results
- [ ] BOM export CSV generated
- [ ] SmartBuckets stores at least 1 generated SVG
- [ ] At least one Vultr call used and visible in logs

---

## 16. Next Steps & Priorities
**If you have 7 days:**
1. Day 0 prep: spin up accounts and sample dataset
2. Day 1–3: focus on convert pipeline and storage
3. Day 4–5: simulation + BOM + UI polish
4. Day 6: record demo, finalize submission materials

**Immediate action items (right now):**
- Confirm whether you want Vultr GPU for the sketch2schem model or to use an externally hosted API.
- Provide sample 3 hand-drawn circuits you want to use in the demo (phone photos are ideal).
- Confirm preferred frontend tech (React + Tailwind suggested).

---

**End of document — CircuitSmith AI Build Pack**

*Edit this document as you build — it's intended to be the single source-of-truth for the hackathon.*

