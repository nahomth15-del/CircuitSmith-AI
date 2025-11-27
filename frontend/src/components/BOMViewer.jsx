import React from 'react';
import './BOMViewer.css';

function BOMViewer({ bom }) {
  if (!bom || bom.length === 0) {
    return null;
  }

  const totalCost = bom.reduce((sum, item) => sum + parseFloat(item.estimated_cost || 0), 0);

  return (
    <div className="bom-viewer">
      <div className="viewer-header">
        <h2>📋 Bill of Materials (BOM)</h2>
        <div className="total-cost">
          Total: ${totalCost.toFixed(2)}
        </div>
      </div>

      <div className="bom-table-container">
        <table className="bom-table">
          <thead>
            <tr>
              <th>Ref</th>
              <th>Value</th>
              <th>Footprint</th>
              <th>Part Number</th>
              <th>Est. Cost</th>
              <th>Vendor</th>
            </tr>
          </thead>
          <tbody>
            {bom.map((item, index) => (
              <tr key={index}>
                <td className="ref-cell">{item.ref}</td>
                <td>{item.value}</td>
                <td className="footprint-cell">{item.footprint}</td>
                <td className="part-cell">{item.suggested_part}</td>
                <td className="cost-cell">${item.estimated_cost}</td>
                <td>
                  <a
                    href={item.vendor_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vendor-link"
                  >
                    View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BOMViewer;
