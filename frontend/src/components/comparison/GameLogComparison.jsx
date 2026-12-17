import React, { useState } from 'react';
import { Calendar, Table, User } from 'lucide-react';
import { TeamBadge } from '../../utils/teamLogos';

export const GameLogComparison = ({ logs, p1Meta, p2Meta, p1Color, p2Color, posGroup }) => {
  const [activeTab, setActiveTab] = useState('both'); // 'both' | 'p1' | 'p2'

  const p1Logs = logs?.player1 || [];
  const p2Logs = logs?.player2 || [];

  const p1Name = p1Meta?.name || 'Player 1';
  const p2Name = p2Meta?.name || 'Player 2';

  // Determine columns according to position group
  const getColumns = () => {
    switch (posGroup) {
      case 'QB':
        return [
          { key: 'passing_yards', label: 'Pass Yds' },
          { key: 'passing_tds', label: 'Pass TD' },
          { key: 'passing_interceptions', label: 'INT' },
          { key: 'carries', label: 'Carries' },
          { key: 'rushing_yards', label: 'Rush Yds' },
          { key: 'rushing_tds', label: 'Rush TD' },
        ];
      case 'WR':
      case 'TE':
        return [
          { key: 'targets', label: 'TGT' },
          { key: 'receptions', label: 'REC' },
          { key: 'receiving_yards', label: 'Rec Yds' },
          { key: 'receiving_tds', label: 'Rec TD' },
        ];
      case 'RB':
        return [
          { key: 'carries', label: 'Carries' },
          { key: 'rushing_yards', label: 'Rush Yds' },
          { key: 'rushing_tds', label: 'Rush TD' },
          { key: 'targets', label: 'TGT' },
          { key: 'receptions', label: 'REC' },
          { key: 'receiving_yards', label: 'Rec Yds' },
        ];
      case 'DL':
      case 'LB':
      case 'DB':
        return [
          { key: 'def_tackles_solo', label: 'Solo' },
          { key: 'def_tackle_assists', label: 'Ast' },
          { key: 'def_sacks', label: 'Sacks' },
          { key: 'def_interceptions', label: 'INT' },
          { key: 'def_pass_defended', label: 'PD' },
        ];
      case 'ST':
        return [
          { key: 'fg_made', label: 'FGM' },
          { key: 'fg_att', label: 'FGA' },
          { key: 'pat_made', label: 'XPM' },
        ];
      default:
        return [
          { key: 'receiving_yards', label: 'Rec Yds' },
          { key: 'rushing_yards', label: 'Rush Yds' },
          { key: 'passing_yards', label: 'Pass Yds' },
          { key: 'def_tackles_solo', label: 'Tackles' },
        ];
    }
  };

  const columns = getColumns();

  const renderTable = (playerLogs, playerName, teamColor, teamAbbr) => {
    if (!playerLogs || playerLogs.length === 0) {
      return (
        <div className="comparison-gamelog-empty">
          <Calendar size={20} color="var(--text-3)" />
          <span>No individual game records logged for {playerName} in selected season.</span>
        </div>
      );
    }

    return (
      <div className="comparison-gamelog-table-wrap">
        <table className="comparison-gamelog-table">
          <thead>
            <tr>
              <th className="text-left">Wk</th>
              <th className="text-left">Season</th>
              <th className="text-left">Team</th>
              {columns.map((c) => (
                <th key={c.key} className="text-right">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {playerLogs.map((g, idx) => (
              <tr key={`${g.season}-${g.week}-${idx}`}>
                <td className="text-left week-cell">
                  <span className="week-pill">W{g.week}</span>
                </td>
                <td className="text-left season-cell">{g.season}</td>
                <td className="text-left team-cell">
                  <div className="team-cell-badge">
                    <TeamBadge abbr={g.team || teamAbbr} size={20} />
                    <span>{g.team || teamAbbr}</span>
                  </div>
                </td>
                {columns.map((c) => (
                  <td key={c.key} className="text-right stat-cell">
                    {g[c.key] ?? '0'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="comparison-gamelog-container glass-panel animate-scale-in">
      {/* Header & View Switcher */}
      <div className="comparison-gamelog-header">
        <div className="comparison-gamelog-header-title">
          <Calendar size={18} color="var(--teal-bright)" />
          <div>
            <h3>Week-by-Week Game Logs</h3>
            <p>Chronological performance breakdown per game played</p>
          </div>
        </div>

        <div className="comparison-gamelog-tabs">
          <button
            type="button"
            className={`comparison-gamelog-tab ${activeTab === 'both' ? 'active' : ''}`}
            onClick={() => setActiveTab('both')}
          >
            Side-by-Side
          </button>
          <button
            type="button"
            className={`comparison-gamelog-tab ${activeTab === 'p1' ? 'active' : ''}`}
            onClick={() => setActiveTab('p1')}
            style={{ color: activeTab === 'p1' ? p1Color : undefined }}
          >
            {p1Name}
          </button>
          <button
            type="button"
            className={`comparison-gamelog-tab ${activeTab === 'p2' ? 'active' : ''}`}
            onClick={() => setActiveTab('p2')}
            style={{ color: activeTab === 'p2' ? p2Color : undefined }}
          >
            {p2Name}
          </button>
        </div>
      </div>

      {/* Tables Content */}
      <div className="comparison-gamelog-content">
        {(activeTab === 'both' || activeTab === 'p1') && (
          <div className="comparison-gamelog-panel">
            <div className="comparison-gamelog-player-bar" style={{ borderColor: `${p1Color}44` }}>
              <TeamBadge abbr={p1Meta?.team} size={26} />
              <span className="comparison-gamelog-player-name" style={{ color: p1Color }}>
                {p1Name}
              </span>
              <span className="comparison-gamelog-count">
                ({p1Logs.length} games recorded)
              </span>
            </div>
            {renderTable(p1Logs, p1Name, p1Color, p1Meta?.team)}
          </div>
        )}

        {(activeTab === 'both' || activeTab === 'p2') && (
          <div className="comparison-gamelog-panel">
            <div className="comparison-gamelog-player-bar" style={{ borderColor: `${p2Color}44` }}>
              <TeamBadge abbr={p2Meta?.team} size={26} />
              <span className="comparison-gamelog-player-name" style={{ color: p2Color }}>
                {p2Name}
              </span>
              <span className="comparison-gamelog-count">
                ({p2Logs.length} games recorded)
              </span>
            </div>
            {renderTable(p2Logs, p2Name, p2Color, p2Meta?.team)}
          </div>
        )}
      </div>
    </div>
  );
};
