import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ dest: '/tmp/uploads' });

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('/tmp/uploads'));

// In-memory storage for demo (replace with SmartSQL in production)
const projects = new Map();
const simulations = new Map();

// Mock component database
const componentDB = {
  'R': { footprint: '0603', vendor_link: 'https://www.digikey.com/resistors' },
  'C': { footprint: '0805', vendor_link: 'https://www.digikey.com/capacitors' },
  'LED': { footprint: 'LED-5MM', vendor_link: 'https://www.digikey.com/leds' },
  'IC555': { footprint: 'DIP-8', vendor_link: 'https://www.digikey.com/555-timer' }
};

// Helper: Generate mock schematic SVG
function generateSchematicSVG(netlist, title) {
  const components = parseNetlist(netlist);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="600" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="#1a1a1a"/>
  <text x="300" y="30" text-anchor="middle" fill="#00ff00" font-size="20" font-family="monospace">
    ${title}
  </text>

  <!-- Power source -->
  <circle cx="100" cy="100" r="20" fill="none" stroke="#00ff00" stroke-width="2"/>
  <text x="100" y="105" text-anchor="middle" fill="#00ff00" font-size="12">+9V</text>

  <!-- Components -->
  ${components.map((comp, idx) => {
    const x = 150 + (idx * 100);
    const y = 150;
    return `
    <rect x="${x}" y="${y}" width="60" height="30" fill="none" stroke="#00ff00" stroke-width="2"/>
    <text x="${x + 30}" y="${y + 20}" text-anchor="middle" fill="#00ff00" font-size="10">${comp.ref}</text>
    <text x="${x + 30}" y="${y + 50}" text-anchor="middle" fill="#00ff00" font-size="8">${comp.value}</text>
    `;
  }).join('')}

  <!-- Connection lines -->
  <line x1="120" y1="100" x2="150" y2="150" stroke="#00ff00" stroke-width="2"/>
  ${components.map((_, idx) => {
    if (idx < components.length - 1) {
      const x1 = 210 + (idx * 100);
      const x2 = 150 + ((idx + 1) * 100);
      return `<line x1="${x1}" y1="165" x2="${x2}" y2="165" stroke="#00ff00" stroke-width="2"/>`;
    }
    return '';
  }).join('')}

  <!-- Ground -->
  <line x1="${150 + (components.length - 1) * 100 + 60}" y1="165" x2="${150 + (components.length - 1) * 100 + 60}" y2="200" stroke="#00ff00" stroke-width="2"/>
  <line x1="${150 + (components.length - 1) * 100 + 40}" y1="200" x2="${150 + (components.length - 1) * 100 + 80}" y2="200" stroke="#00ff00" stroke-width="2"/>
  <line x1="${150 + (components.length - 1) * 100 + 45}" y1="205" x2="${150 + (components.length - 1) * 100 + 75}" y2="205" stroke="#00ff00" stroke-width="2"/>
  <line x1="${150 + (components.length - 1) * 100 + 50}" y1="210" x2="${150 + (components.length - 1) * 100 + 70}" y2="210" stroke="#00ff00" stroke-width="2"/>
</svg>`;
}

// Helper: Parse netlist to extract components
function parseNetlist(netlist) {
  const lines = netlist.split('\n').filter(line => line.trim());
  return lines.map(line => {
    const parts = line.trim().split(/\s+/);
    return {
      ref: parts[0] || 'R1',
      node1: parts[1] || '1',
      node2: parts[2] || '2',
      value: parts[3] || '1k'
    };
  });
}

// Helper: Generate BOM from netlist
function generateBOM(netlist) {
  const components = parseNetlist(netlist);
  return components.map(comp => {
    const type = comp.ref.replace(/\d+/, '');
    const dbEntry = componentDB[type] || { footprint: 'unknown', vendor_link: '#' };

    return {
      ref: comp.ref,
      value: comp.value,
      footprint: dbEntry.footprint,
      suggested_part: `${type}-${comp.value}-${dbEntry.footprint}`,
      vendor_link: dbEntry.vendor_link,
      estimated_cost: (Math.random() * 2 + 0.1).toFixed(2)
    };
  });
}

// Helper: Generate text description from netlist/prompt
function generateAIDescription(netlist, prompt) {
  const components = parseNetlist(netlist);
  const compCount = components.length;

  if (prompt && prompt.toLowerCase().includes('555')) {
    return `This circuit is a classic 555 timer configuration in astable mode. The 555 IC generates a square wave output that blinks an LED. The frequency is determined by the RC time constants. With the current values (R1=${components[0]?.value || '1k'}, C1=${components[1]?.value || '10u'}), the LED should blink at approximately 1Hz. The circuit operates from a 9V supply and the LED current is limited by a series resistor to prevent damage.`;
  }

  if (prompt && prompt.toLowerCase().includes('divider')) {
    return `This is a voltage divider circuit using resistors ${components[0]?.ref || 'R1'} and ${components[1]?.ref || 'R2'}. The output voltage is determined by the ratio of the resistances. With equal values, the output will be approximately half of the input voltage. This simple circuit is commonly used for level shifting and voltage scaling in analog circuits.`;
  }

  return `This circuit contains ${compCount} component${compCount !== 1 ? 's' : ''}. The components are connected to form a functional electronic circuit. Analysis suggests this is a basic analog circuit that will operate as designed when powered with the appropriate voltage supply. Check component ratings and ensure proper power supply decoupling for reliable operation.`;
}

// Helper: Generate simulation waveform data
function generateWaveform(simProfile) {
  const points = 100;
  const waveform = [];

  for (let i = 0; i < points; i++) {
    const t = i / 10; // Time in ms
    let value;

    if (simProfile === 'blink') {
      // Square wave for LED blink
      value = Math.floor(t) % 2 === 0 ? 5 : 0;
    } else if (simProfile === 'dc') {
      // DC response with RC charge curve
      value = 5 * (1 - Math.exp(-t / 2));
    } else {
      // Default sine wave
      value = 2.5 + 2.5 * Math.sin(t / 2);
    }

    waveform.push({ time: t, voltage: value });
  }

  return waveform;
}

// API Routes

// POST /api/convert - Convert image or text to schematic
app.post('/api/convert', upload.single('file'), async (req, res) => {
  try {
    const userId = req.body.user_id || 'demo-user';
    const prompt = req.body.prompt || '';
    const projectTitle = req.body.project_title || 'Untitled Project';
    const file = req.file;

    console.log(`[CONVERT] User: ${userId}, Title: ${projectTitle}, Prompt: "${prompt}", File: ${file?.filename}`);

    // Generate mock netlist based on prompt or default
    let netlist;
    if (prompt.toLowerCase().includes('555')) {
      netlist = `R1 1 2 1k
C1 2 0 10u
R2 3 4 10k
LED1 4 0 RED
IC555 1 2 3 4 5 6 7 8`;
    } else if (prompt.toLowerCase().includes('divider')) {
      netlist = `R1 1 2 10k
R2 2 0 10k`;
    } else {
      netlist = `R1 1 2 1k
C1 2 0 10u
LED1 2 0 RED`;
    }

    // Generate schematic SVG
    const schematicSVG = generateSchematicSVG(netlist, projectTitle);

    // Generate BOM
    const bom = generateBOM(netlist);

    // Create project
    const projectId = uuidv4();
    const project = {
      id: projectId,
      user_id: userId,
      title: projectTitle,
      netlist,
      bom,
      schematic_svg: schematicSVG,
      prompt,
      file_path: file?.path,
      created_at: new Date().toISOString(),
      status: 'complete'
    };

    projects.set(projectId, project);

    // Save schematic to file
    const schematicPath = path.join('/tmp/uploads', `${projectId}-schematic.svg`);
    await fs.writeFile(schematicPath, schematicSVG);

    res.json({
      project_id: projectId,
      schematic_url: `/uploads/${projectId}-schematic.svg`,
      schematic_svg: schematicSVG,
      netlist,
      bom,
      status: 'complete',
      description: generateAIDescription(netlist, prompt)
    });
  } catch (error) {
    console.error('[CONVERT ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/simulate - Run simulation on a netlist
app.post('/api/simulate', async (req, res) => {
  try {
    const { project_id, sim_profile = 'blink' } = req.body;

    console.log(`[SIMULATE] Project: ${project_id}, Profile: ${sim_profile}`);

    const project = projects.get(project_id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Generate waveform data
    const waveform = generateWaveform(sim_profile);

    // Create simulation result
    const simId = uuidv4();
    const simulation = {
      id: simId,
      project_id,
      sim_profile,
      waveform,
      summary: {
        pass: true,
        notes: sim_profile === 'blink'
          ? 'LED blink frequency: ~1Hz. Circuit operating normally.'
          : 'Simulation completed successfully. All voltages within expected ranges.'
      },
      created_at: new Date().toISOString()
    };

    simulations.set(simId, simulation);

    res.json({
      sim_id: simId,
      waveform,
      summary: simulation.summary
    });
  } catch (error) {
    console.error('[SIMULATE ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/project/:id - Fetch project metadata
app.get('/api/project/:id', (req, res) => {
  try {
    const projectId = req.params.id;
    const project = projects.get(projectId);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({
      id: project.id,
      title: project.title,
      schematic_url: `/uploads/${project.id}-schematic.svg`,
      schematic_svg: project.schematic_svg,
      netlist: project.netlist,
      bom: project.bom,
      created_at: project.created_at
    });
  } catch (error) {
    console.error('[PROJECT ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/projects - List all projects
app.get('/api/projects', (req, res) => {
  try {
    const projectList = Array.from(projects.values()).map(p => ({
      id: p.id,
      title: p.title,
      created_at: p.created_at,
      status: p.status
    }));

    res.json({ projects: projectList });
  } catch (error) {
    console.error('[PROJECTS ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/export - Request export (KiCad/netlist/gerber)
app.post('/api/export', async (req, res) => {
  try {
    const { project_id, format = 'netlist' } = req.body;

    const project = projects.get(project_id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    let exportContent;
    let filename;
    let contentType;

    if (format === 'kicad' || format === 'netlist') {
      exportContent = `( export (version D)
  (design
    (source "${project.title}")
    (date "${new Date().toISOString()}")
    (tool "CircuitSmith AI"))
  (components
${project.bom.map(item => `    (comp (ref ${item.ref})
      (value ${item.value})
      (footprint ${item.footprint}))`).join('\n')}
  )
  (nets
${project.netlist.split('\n').map((line, idx) => `    (net (code ${idx + 1}) (name "Net-${idx + 1}"))`).join('\n')}
  )
)`;
      filename = `${project_id}.net`;
      contentType = 'text/plain';
    } else if (format === 'bom') {
      exportContent = 'Reference,Value,Footprint,Part Number,Vendor Link,Est. Cost\n' +
        project.bom.map(item =>
          `${item.ref},${item.value},${item.footprint},${item.suggested_part},${item.vendor_link},$${item.estimated_cost}`
        ).join('\n');
      filename = `${project_id}-bom.csv`;
      contentType = 'text/csv';
    } else {
      return res.status(400).json({ error: 'Unsupported format' });
    }

    const exportPath = path.join('/tmp/uploads', filename);
    await fs.writeFile(exportPath, exportContent);

    res.json({
      export_url: `/uploads/${filename}`,
      format,
      filename
    });
  } catch (error) {
    console.error('[EXPORT ERROR]', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 CircuitSmith AI Backend running on port ${PORT}`);
  console.log(`📊 API endpoints:`);
  console.log(`   POST /api/convert     - Convert image/text to schematic`);
  console.log(`   POST /api/simulate    - Run circuit simulation`);
  console.log(`   GET  /api/project/:id - Get project details`);
  console.log(`   GET  /api/projects    - List all projects`);
  console.log(`   POST /api/export      - Export project files`);
  console.log(`   GET  /health          - Health check`);
});
