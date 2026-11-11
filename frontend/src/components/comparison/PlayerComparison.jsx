import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GitCompare, RotateCcw, ChevronDown } from 'lucide-react';
import { comparePlayers, getComparisonPresets } from '../../services/api';
import { PlayerSelectionCard } from './PlayerSelectionCard';
import { PositionCheckBanner } from './PositionCheckBanner';
import { StatComparisonBoard } from './StatComparisonBoard';
import { GameLogComparison } from './GameLogComparison';
import { TEAM_INFO } from '../../utils/teamLogos';

const SEASONS = ['2026', '2025', '2024', '2023', 'all'];

const GROUP_LABELS = {
  QB: 'Quarterbacks', WR: 'Wide Receivers', RB: 'Running Backs',
  TE: 'Tight Ends', OL: 'O-Linemen', DL: 'D-Linemen',
  LB: 'Linebackers', DB: 'Defensive Backs', ST: 'Special Teams',
};

export const PlayerComparison = ({ season: appSeason }) => {
  const [presets, setPresets] = useState([]);
  const [groupedPresets, setGroupedPresets] = useState({});
  const [presetsOpen, setPresetsOpen] = useState(false);
  const presetsRef = useRef(null);

  const [player1, setPlayer1] = useState('Justin Jefferson');
  const [player2, setPlayer2] = useState("Ja'Marr Chase");
  const [selectedSeason, setSelectedSeason] = useState(String(appSeason || '2026'));
  const [lockPosition, setLockPosition] = useState(false);

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showGameLogs, setShowGameLogs] = useState(false);

  useEffect(() => {
    getComparisonPresets()
      .then(r => { setPresets(r.presets || []); setGroupedPresets(r.grouped || {}); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!presetsOpen) return;
    const handler = (e) => {
      if (presetsRef.current && !presetsRef.current.contains(e.target)) setPresetsOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [presetsOpen]);

  const runComparison = useCallback((p1 = player1, p2 = player2, s = selectedSeason) => {
    if (!p1.trim() || !p2.trim()) return;
    setIsLoading(true);
    setError(null);
    comparePlayers(p1.trim(), p2.trim(), s)
      .then(d => { setData(d); setIsLoading(false); })
      .catch(err => { setError(err.message || 'Could not load comparison data.'); setIsLoading(false); });
  }, [player1, player2, selectedSeason]);

  // Auto-run on mount with defaults
  useEffect(() => { runComparison(); }, []);

  // Re-run on season change
  useEffect(() => {
    if (player1 && player2) runComparison(player1, player2, selectedSeason);
  }, [selectedSeason]);

  const handlePreset = (preset) => {
    setPlayer1(preset.player1);
    setPlayer2(preset.player2);
    setPresetsOpen(false);
    runComparison(preset.player1, preset.player2, selectedSeason);
  };

  const handleReset = () => {
    setPlayer1('Justin Jefferson');
    setPlayer2("Ja'Marr Chase");
    setData(null);
    setError(null);
  };

  const posCheck = data?.position_check;
  const p1Meta = data?.player1;
  const p2Meta = data?.player2;

  const getTeamColor = (team) => (TEAM_INFO[team]?.primary || '#10b981');
  const p1Color = getTeamColor(p1Meta?.team || '');
  const p2Color = getTeamColor(p2Meta?.team || '');

  return (
    <div className="content-area comparison-page">

      {/* ── Page Header */}
      <div className="comparison-page-header glass-panel">
        <div className="comparison-page-header-left">
          <div className="comparison-page-icon">
            <GitCompare size={22} color="#ffffff" />
          </div>
          <div>
            <h1 className="comparison-page-title">Player Comparison</h1>
            <p className="comparison-page-subtitle">
              Compare any 2 NFL players side-by-side — starters &amp; backups
            </p>
          </div>
        </div>

        <div className="comparison-page-header-right">
          <div className="comparison-season-select">
            <label>Season</label>
            <select value={selectedSeason} onChange={e => setSelectedSeason(e.target.value)}>
              {SEASONS.map(s => (
                <option key={s} value={s}>{s === 'all' ? 'All Seasons' : s}</option>
              ))}
            </select>
          </div>

          <div className="comparison-presets-wrap" ref={presetsRef}>
            <button className="comparison-preset-btn" onClick={() => setPresetsOpen(v => !v)}>
              <span>Rivalries</span>
              <ChevronDown size={14} style={{ transition: 'transform 0.2s', transform: presetsOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            {presetsOpen && (
              <div className="comparison-presets-dropdown">
                {Object.entries(groupedPresets).map(([grp, items]) => (
                  <div key={grp}>
                    <div className="comparison-presets-group-label">{GROUP_LABELS[grp] || grp}</div>
                    {items.map((p, i) => (
                      <button key={i} className="comparison-presets-item" onClick={() => handlePreset(p)}>
                        {p.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button className="comparison-reset-btn" onClick={handleReset} title="Reset">
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* ── Position Check Banner */}
      {data && (
        <PositionCheckBanner
          posCheck={posCheck}
          lockPosition={lockPosition}
          setLockPosition={setLockPosition}
        />
      )}

      {/* ── Player Selection Slots */}
      <div className="comparison-slots">
        <PlayerSelectionCard
          slot={1}
          playerName={player1}
          setPlayerName={setPlayer1}
          meta={p1Meta}
          teamColor={p1Color}
          positionFilter={null}
          onSelectPlayer={(selectedName) => {
            setPlayer1(selectedName);
            runComparison(selectedName, player2, selectedSeason);
          }}
          onCompare={() => runComparison(player1, player2, selectedSeason)}
          isLoading={isLoading}
        />

        <div className="comparison-vs-badge">
          <span>VS</span>
        </div>

        <PlayerSelectionCard
          slot={2}
          playerName={player2}
          setPlayerName={setPlayer2}
          meta={p2Meta}
          teamColor={p2Color}
          positionFilter={lockPosition && p1Meta?.position ? p1Meta.position : null}
          onSelectPlayer={(selectedName) => {
            setPlayer2(selectedName);
            runComparison(player1, selectedName, selectedSeason);
          }}
          onCompare={() => runComparison(player1, player2, selectedSeason)}
          isLoading={isLoading}
        />
      </div>

      {/* ── Loading */}
      {isLoading && (
        <div className="comparison-loading">
          <div className="comparison-loading-spinner" />
          <span>Aggregating season stats…</span>
        </div>
      )}

      {/* ── Error */}
      {!isLoading && error && (
        <div className="comparison-error glass-panel">
          <p>⚠ {error}</p>
          <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 6 }}>
            Try adjusting the player names or switch to "All Seasons".
          </p>
        </div>
      )}

      {/* ── Stats Dashboard */}
      {!isLoading && data && !error && (
        <>
          <StatComparisonBoard
            categories={data.comparison_categories || []}
            p1Meta={p1Meta}
            p2Meta={p2Meta}
            p1Color={p1Color}
            p2Color={p2Color}
          />

          <button
            className="comparison-gamelog-toggle glass-panel"
            onClick={() => setShowGameLogs(v => !v)}
          >
            <GitCompare size={15} />
            <span>{showGameLogs ? 'Hide' : 'Show'} Week-by-Week Game Logs</span>
            <ChevronDown
              size={14}
              style={{
                marginLeft: 'auto',
                transform: showGameLogs ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.25s ease',
              }}
            />
          </button>

          {showGameLogs && (
            <GameLogComparison
              logs={data.game_logs}
              p1Meta={p1Meta}
              p2Meta={p2Meta}
              p1Color={p1Color}
              p2Color={p2Color}
              posGroup={posCheck?.group1 || ''}
            />
          )}
        </>
      )}
    </div>
  );
};

export default PlayerComparison;
