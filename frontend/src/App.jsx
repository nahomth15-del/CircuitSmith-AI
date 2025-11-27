import React, { useState, useEffect } from 'react';
import './App.css';
import UploadSection from './components/UploadSection';
import SchematicViewer from './components/SchematicViewer';
import SimulationViewer from './components/SimulationViewer';
import BOMViewer from './components/BOMViewer';
import ProjectList from './components/ProjectList';
import ChatAssistant from './components/ChatAssistant';

function App() {
  const [currentProject, setCurrentProject] = useState(null);
  const [simulation, setSimulation] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load projects on mount
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (err) {
      console.error('Failed to load projects:', err);
    }
  };

  const handleConvert = async (formData) => {
    setLoading(true);
    setError(null);
    setCurrentProject(null);
    setSimulation(null);

    try {
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Conversion failed');
      }

      const data = await response.json();
      setCurrentProject(data);
      await loadProjects();
    } catch (err) {
      setError(err.message);
      console.error('Conversion error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async (simProfile = 'blink') => {
    if (!currentProject) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: currentProject.project_id,
          sim_profile: simProfile
        })
      });

      if (!response.ok) {
        throw new Error('Simulation failed');
      }

      const data = await response.json();
      setSimulation(data);
    } catch (err) {
      setError(err.message);
      console.error('Simulation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    if (!currentProject) return;

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: currentProject.project_id,
          format
        })
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const data = await response.json();

      // Trigger download
      const link = document.createElement('a');
      link.href = data.export_url;
      link.download = data.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setError(err.message);
      console.error('Export error:', err);
    }
  };

  const handleLoadProject = async (projectId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/project/${projectId}`);

      if (!response.ok) {
        throw new Error('Failed to load project');
      }

      const data = await response.json();
      setCurrentProject({
        project_id: data.id,
        schematic_svg: data.schematic_svg,
        netlist: data.netlist,
        bom: data.bom,
        status: 'complete'
      });
      setSimulation(null);
    } catch (err) {
      setError(err.message);
      console.error('Load project error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1 className="logo">⚡ CircuitSmith AI</h1>
          <p className="tagline">Turn your sketches into working circuits in seconds</p>
        </div>
      </header>

      <main className="main-content">
        <div className="workspace">
          {/* Left Panel - Upload & Controls */}
          <aside className="sidebar">
            <UploadSection onConvert={handleConvert} loading={loading} />

            {currentProject && (
              <div className="controls">
                <h3>Actions</h3>
                <button
                  className="btn btn-primary"
                  onClick={() => handleSimulate('blink')}
                  disabled={loading}
                >
                  🔬 Simulate Circuit
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => handleExport('netlist')}
                  disabled={loading}
                >
                  📥 Export Netlist
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => handleExport('bom')}
                  disabled={loading}
                >
                  📋 Export BOM
                </button>
              </div>
            )}

            <ProjectList
              projects={projects}
              onLoadProject={handleLoadProject}
              currentProjectId={currentProject?.project_id}
            />
          </aside>

          {/* Center Panel - Schematic & Simulation */}
          <section className="viewer-panel">
            {error && (
              <div className="error-banner">
                ❌ {error}
              </div>
            )}

            {loading && (
              <div className="loading">
                <div className="spinner"></div>
                <p>Processing...</p>
              </div>
            )}

            {!currentProject && !loading && (
              <div className="empty-state">
                <div className="empty-icon">📸</div>
                <h2>No Project Loaded</h2>
                <p>Upload a circuit sketch or enter a text description to get started</p>
                <div className="examples">
                  <h3>Try these examples:</h3>
                  <ul>
                    <li>"Make a 555 timer that blinks an LED once per second"</li>
                    <li>"Design a voltage divider that halves 9V"</li>
                    <li>"Create a simple RC low-pass filter"</li>
                  </ul>
                </div>
              </div>
            )}

            {currentProject && (
              <>
                <SchematicViewer
                  schematicSVG={currentProject.schematic_svg}
                  netlist={currentProject.netlist}
                />

                {simulation && (
                  <SimulationViewer
                    waveform={simulation.waveform}
                    summary={simulation.summary}
                  />
                )}

                {currentProject.bom && (
                  <BOMViewer bom={currentProject.bom} />
                )}

                {currentProject.description && (
                  <div className="ai-description">
                    <h3>🤖 AI Analysis</h3>
                    <p>{currentProject.description}</p>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Right Panel - Chat Assistant */}
          <aside className="chat-panel">
            <ChatAssistant
              currentProject={currentProject}
              simulation={simulation}
            />
          </aside>
        </div>
      </main>

      <footer className="footer">
        <p>CircuitSmith AI - Powered by Raindrop SmartComponents & Vultr | Built for AI Championship Hackathon</p>
      </footer>
    </div>
  );
}

export default App;
