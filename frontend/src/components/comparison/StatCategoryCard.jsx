import React from 'react';
import {
  Zap,
  Target,
  TrendingUp,
  Flame,
  Shield,
  Activity,
  Calendar,
  BarChart2,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { StatComparisonRow } from './StatComparisonRow';

const ICON_MAP = {
  Zap,
  Target,
  TrendingUp,
  Flame,
  Shield,
  Activity,
  Calendar,
  BarChart2,
  AlertTriangle,
  Layers,
};

export const StatCategoryCard = ({ category, p1Color, p2Color, p1Meta, p2Meta }) => {
  const IconComponent = ICON_MAP[category.icon] || Layers;
  const catColor = category.color || 'var(--teal-bright)';

  // Calculate quick tally of category leaders
  const p1CategoryWins = category.rows.filter((r) => r.leader === 'player1').length;
  const p2CategoryWins = category.rows.filter((r) => r.leader === 'player2').length;

  return (
    <div className="comparison-cat-card glass-panel">
      {/* Category Card Header */}
      <div className="comparison-cat-header">
        <div className="comparison-cat-header-left">
          <div
            className="comparison-cat-icon-badge"
            style={{ color: catColor, background: `${catColor}18`, borderColor: `${catColor}44` }}
          >
            <IconComponent size={16} />
          </div>
          <div>
            <h3 className="comparison-cat-title">{category.title}</h3>
            <span className="comparison-cat-subtitle">
              {category.rows.length} comparative metrics
            </span>
          </div>
        </div>

        <div className="comparison-cat-tally">
          <span
            className="comparison-cat-tally-pill"
            style={{ color: p1Color, borderColor: `${p1Color}50` }}
            title={`${p1Meta?.name || 'Player 1'} leads in ${p1CategoryWins} metrics`}
          >
            {p1CategoryWins} leads
          </span>
          <span className="comparison-cat-tally-vs">:</span>
          <span
            className="comparison-cat-tally-pill"
            style={{ color: p2Color, borderColor: `${p2Color}50` }}
            title={`${p2Meta?.name || 'Player 2'} leads in ${p2CategoryWins} metrics`}
          >
            {p2CategoryWins} leads
          </span>
        </div>
      </div>

      {/* Rows of Comparison Metrics */}
      <div className="comparison-cat-rows">
        {category.rows.map((row) => (
          <StatComparisonRow
            key={row.key}
            row={row}
            p1Color={p1Color}
            p2Color={p2Color}
            p1Name={p1Meta?.name || 'Player 1'}
            p2Name={p2Meta?.name || 'Player 2'}
          />
        ))}
      </div>
    </div>
  );
};
