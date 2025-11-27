import React, { useState } from 'react';
import './SchematicViewer.css';

function SchematicViewer({ schematicSVG, netlist }) {
  const [showNetlist, setShowNetlist] = useState(false);

  return (
    <div className="schematic-viewer">
      <div className="viewer-header">
        <h2>📐 Circuit Schematic</h2>
        <button
          className="toggle-btn"
          onClick={() => setShowNetlist(!showNetlist)}
        >
          {showNetlist ? '🖼️ Show Diagram' : '📝 Show Netlist'}
        </button>
      </div>

      {showNetlist ? (
        <div className="netlist-view">
          <pre className="netlist-code">{netlist}</pre>
        </div>
      ) : (
        <div className="schematic-canvas">
          <div
            className="svg-container"
            dangerouslySetInnerHTML={{ __html: schematicSVG }}
          />
        </div>
      )}
    </div>
  );
}

export default SchematicViewer;
