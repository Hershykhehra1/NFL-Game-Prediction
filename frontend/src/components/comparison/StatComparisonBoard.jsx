import React from 'react';
import {
  Trophy,
  BarChart3,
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
  Crown,
} from 'lucide-react';
import { TeamBadge } from '../../utils/teamLogos';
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

export const StatComparisonBoard = ({ categories, p1Meta, p2Meta, p1Color, p2Color }) => {
  if (!categories || categories.length === 0) {
    return (
      <div className="comparison-board-empty glass-panel">
        <BarChart3 size={32} color="var(--text-3)" />
        <p>No comparison categories available for this combination.</p>
      </div>
    );
  }

  // Calculate overall metrics won
  let p1TotalWins = 0;
  let p2TotalWins = 0;
  let totalTies = 0;
  let totalMetrics = 0;

  categories.forEach((cat) => {
    cat.rows.forEach((r) => {
      totalMetrics++;
      if (r.leader === 'player1') p1TotalWins++;
      else if (r.leader === 'player2') p2TotalWins++;
      else totalTies++;
    });
  });

  const p1Name = p1Meta?.name || 'Player 1';
  const p2Name = p2Meta?.name || 'Player 2';

  const p1IsOverallLeader = p1TotalWins > p2TotalWins;
  const p2IsOverallLeader = p2TotalWins > p1TotalWins;

  let leaderText = `Evenly Matched (${p1TotalWins} - ${p2TotalWins})`;
  if (p1IsOverallLeader) {
    leaderText = `${p1Name} Leads Overall (${p1TotalWins} - ${p2TotalWins})`;
  } else if (p2IsOverallLeader) {
    leaderText = `${p2Name} Leads Overall (${p2TotalWins} - ${p1TotalWins})`;
  }

  return (
    <div className="comparison-unified-board glass-panel">
      {/* ── Unified Section Top: Integrated Head-to-Head Header */}
      <div className="comparison-unified-header">
        {/* Player 1 Summary */}
        <div className="comparison-unified-player p1-side">
          <TeamBadge abbr={p1Meta?.team} size={44} />
          <div className="comparison-unified-player-info">
            <div className="comparison-name-row">
              <span className="comparison-unified-player-name">{p1Name}</span>
              {/* Number of leads right next to name in constant green */}
              <span className="comparison-name-leads-badge green-constant" title={`${p1Name} leads in ${p1TotalWins} stats`}>
                {p1TotalWins} {p1TotalWins === 1 ? 'Lead' : 'Leads'}
              </span>
              {/* Leader indicator in constant green */}
              {p1IsOverallLeader && (
                <span className="comparison-name-leader-tag green-constant" title="Overall Leader">
                  <Crown size={11} />
                  <span>Leader</span>
                </span>
              )}
            </div>
            <span className="comparison-unified-player-sub">
              {p1Meta?.team || 'NFL'} • {p1Meta?.position || ''}
            </span>
          </div>
        </div>

        {/* Center: Overall Verdict in Constant Green */}
        <div className="comparison-unified-center">
          <div className="comparison-verdict-badge green-constant">
            <Trophy size={15} />
            <span>{leaderText}</span>
          </div>
          <div className="comparison-metrics-subtext">
            {totalMetrics} metrics evaluated {totalTies > 0 ? `• ${totalTies} tied` : ''}
          </div>
        </div>

        {/* Player 2 Summary */}
        <div className="comparison-unified-player p2-side">
          <div className="comparison-unified-player-info text-right">
            <div className="comparison-name-row justify-end">
              {/* Leader indicator in constant green */}
              {p2IsOverallLeader && (
                <span className="comparison-name-leader-tag green-constant" title="Overall Leader">
                  <Crown size={11} />
                  <span>Leader</span>
                </span>
              )}
              {/* Number of leads right next to name in constant green */}
              <span className="comparison-name-leads-badge green-constant" title={`${p2Name} leads in ${p2TotalWins} stats`}>
                {p2TotalWins} {p2TotalWins === 1 ? 'Lead' : 'Leads'}
              </span>
              <span className="comparison-unified-player-name">{p2Name}</span>
            </div>
            <span className="comparison-unified-player-sub">
              {p2Meta?.team || 'NFL'} • {p2Meta?.position || ''}
            </span>
          </div>
          <TeamBadge abbr={p2Meta?.team} size={44} />
        </div>
      </div>

      {/* Column Titles Bar for perfect scanability */}
      <div className="comparison-columns-bar">
        <div className="comparison-col-title text-left">
          <span className="comparison-col-player-name">{p1Name}</span>
          <span className="comparison-col-leads green-constant">({p1TotalWins} leads)</span>
        </div>
        <div className="comparison-col-title text-center">
          METRICS &amp; FORMULAS
        </div>
        <div className="comparison-col-title text-right">
          <span className="comparison-col-leads green-constant">({p2TotalWins} leads)</span>
          <span className="comparison-col-player-name">{p2Name}</span>
        </div>
      </div>

      {/* ── Single Unified Content: All categories in one continuous, readable section */}
      <div className="comparison-unified-stream">
        {categories.map((category, catIdx) => {
          const IconComponent = ICON_MAP[category.icon] || Layers;
          const catColor = category.color || 'var(--teal-bright)';

          const p1CatWins = category.rows.filter((r) => r.leader === 'player1').length;
          const p2CatWins = category.rows.filter((r) => r.leader === 'player2').length;

          return (
            <div key={category.title || catIdx} className="comparison-stream-section">
              {/* Highlighted Section Ribbon */}
              <div
                className="comparison-section-ribbon"
                style={{
                  borderLeftColor: catColor,
                  background: `linear-gradient(90deg, ${catColor}14 0%, rgba(11, 20, 27, 0.4) 60%, ${catColor}08 100%)`,
                }}
              >
                <div className="comparison-ribbon-left">
                  <div
                    className="comparison-ribbon-icon-wrap"
                    style={{
                      color: catColor,
                      background: `${catColor}22`,
                      borderColor: `${catColor}44`,
                    }}
                  >
                    <IconComponent size={15} />
                  </div>
                  <div>
                    <span className="comparison-ribbon-title">{category.title}</span>
                    <span className="comparison-ribbon-count">
                      ({category.rows.length} stats)
                    </span>
                  </div>
                </div>

                <div className="comparison-ribbon-tally">
                  <span className="comparison-ribbon-pill green-constant">
                    {p1Name.split(' ').pop()}: <strong>{p1CatWins} leads</strong>
                  </span>
                  <span className="comparison-ribbon-divider">•</span>
                  <span className="comparison-ribbon-pill green-constant">
                    {p2Name.split(' ').pop()}: <strong>{p2CatWins} leads</strong>
                  </span>
                </div>
              </div>

              {/* Rows inside this section */}
              <div className="comparison-section-rows">
                {category.rows.map((row) => (
                  <StatComparisonRow
                    key={row.key}
                    row={row}
                    p1Color={p1Color}
                    p2Color={p2Color}
                    p1Name={p1Name}
                    p2Name={p2Name}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
