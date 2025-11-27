import React, { useEffect, useRef } from 'react';
import './SimulationViewer.css';

function SimulationViewer({ waveform, summary }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (waveform && canvasRef.current) {
      drawWaveform();
    }
  }, [waveform]);

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = '#00ff0020';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let x = 0; x < width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal grid lines
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw axes
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;

    // Y-axis
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(40, height - 40);
    ctx.stroke();

    // X-axis
    ctx.beginPath();
    ctx.moveTo(40, height - 40);
    ctx.lineTo(width, height - 40);
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#00ff00';
    ctx.font = '12px monospace';
    ctx.fillText('V (volts)', 5, 20);
    ctx.fillText('Time (ms)', width - 80, height - 10);

    // Draw waveform
    if (!waveform || waveform.length === 0) return;

    const maxVoltage = Math.max(...waveform.map(p => p.voltage));
    const minVoltage = Math.min(...waveform.map(p => p.voltage));
    const voltageRange = maxVoltage - minVoltage || 1;

    const maxTime = Math.max(...waveform.map(p => p.time));
    const plotWidth = width - 60;
    const plotHeight = height - 60;

    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.beginPath();

    waveform.forEach((point, index) => {
      const x = 50 + (point.time / maxTime) * plotWidth;
      const y = height - 50 - ((point.voltage - minVoltage) / voltageRange) * plotHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw voltage markers
    ctx.fillStyle = '#00ff00';
    ctx.font = '10px monospace';
    for (let i = 0; i <= 5; i++) {
      const v = minVoltage + (voltageRange * i / 5);
      const y = height - 50 - (i / 5) * plotHeight;
      ctx.fillText(v.toFixed(1), 5, y + 4);
    }
  };

  return (
    <div className="simulation-viewer">
      <div className="viewer-header">
        <h2>📊 Simulation Results</h2>
      </div>

      <div className="waveform-container">
        <canvas
          ref={canvasRef}
          width={600}
          height={300}
          className="waveform-canvas"
        />
      </div>

      {summary && (
        <div className={`simulation-summary ${summary.pass ? 'pass' : 'fail'}`}>
          <div className="summary-badge">
            {summary.pass ? '✓ PASS' : '✗ FAIL'}
          </div>
          <p>{summary.notes}</p>
        </div>
      )}
    </div>
  );
}

export default SimulationViewer;
