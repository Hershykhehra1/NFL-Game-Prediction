import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { getStatDefinition } from '../../utils/statDefinitions';

export const StatComparisonRow = ({ row, p1Color, p2Color, p1Name, p2Name }) => {
  const [showInfo, setShowInfo] = useState(false);
  const infoRef = useRef(null);

  const def = getStatDefinition(row.key, '', row.label);
  const description = row.description || def.description;
  const formula = def.formula;

  useEffect(() => {
    if (!showInfo) return;
    const handleClick = (e) => {
      if (infoRef.current && !infoRef.current.contains(e.target)) {
        setShowInfo(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showInfo]);

  const p1Wins = row.leader === 'player1';
  const p2Wins = row.leader === 'player2';

  // Format values for display
  const formatVal = (val) => {
    if (val === null || val === undefined) return '0';
    if (row.format === 'pct') return `${val}%`;
    if (typeof val === 'number') {
      return val.toLocaleString();
    }
    return val;
  };

  return (
    <div className="comparison-stat-row">
      <div className="comparison-stat-row-content">
        {/* Player 1 Stat Value — Highlighted in green if Player 1 has more */}
        <div className="comparison-val-col col-left">
          <span
            className={`comparison-val-num ${p1Wins ? 'stat-val-green' : 'stat-val-default'}`}
          >
            {formatVal(row.value1)}
          </span>
        </div>

        {/* Center: Stat Metric Label & Info Bubble */}
        <div className="comparison-stat-label-col" ref={infoRef}>
          <button
            type="button"
            className="comparison-stat-label-btn"
            onClick={() => setShowInfo((v) => !v)}
            title="Click for stat calculation and details"
          >
            <span className="comparison-stat-name">{row.label}</span>
            <span className="comparison-stat-abbr">{row.abbr}</span>
            <HelpCircle size={12} className="comparison-help-icon" />
          </button>

          {/* Floating Info Popover */}
          {showInfo && (
            <div className="comparison-info-popover glass-panel animate-scale-in">
              <div className="comparison-info-header">
                <div>
                  <span className="comparison-info-abbr">{row.abbr}</span>
                  <span className="comparison-info-title">{row.label}</span>
                </div>
                <button
                  type="button"
                  className="comparison-info-close"
                  onClick={() => setShowInfo(false)}
                >
                  <X size={13} />
                </button>
              </div>
              {description && (
                <p className="comparison-info-desc">{description}</p>
              )}
              {formula && (
                <div className="comparison-info-formula">
                  <strong>Formula: </strong>
                  <code>{formula}</code>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Player 2 Stat Value — Highlighted in green if Player 2 has more */}
        <div className="comparison-val-col col-right">
          <span
            className={`comparison-val-num ${p2Wins ? 'stat-val-green' : 'stat-val-default'}`}
          >
            {formatVal(row.value2)}
          </span>
        </div>
      </div>

      {/* Proportional Advantage Comparison Bar */}
      <div className="comparison-bar-container">
        <div
          className="comparison-bar-fill p1-fill"
          style={{
            width: `${row.pct1}%`,
            background: p1Color,
            boxShadow: p1Wins ? `0 0 10px ${p1Color}88` : 'none',
          }}
          title={`${p1Name}: ${formatVal(row.value1)} (${row.pct1}%)`}
        />
        <div
          className="comparison-bar-fill p2-fill"
          style={{
            width: `${row.pct2}%`,
            background: p2Color,
            boxShadow: p2Wins ? `0 0 10px ${p2Color}88` : 'none',
          }}
          title={`${p2Name}: ${formatVal(row.value2)} (${row.pct2}%)`}
        />
      </div>
    </div>
  );
};
