import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Check, User, Loader2 } from 'lucide-react';
import { searchPlayers } from '../../services/api';
import { TeamBadge, TEAM_INFO } from '../../utils/teamLogos';

export const PlayerSelectionCard = ({
  slot,
  playerName,
  setPlayerName,
  meta,
  teamColor = '#10b981',
  positionFilter = null,
  onSelectPlayer,
  onCompare,
  isLoading,
}) => {
  const [searchTerm, setSearchTerm] = useState(playerName || '');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchContainerRef = useRef(null);

  // Sync internal search term when playerName prop changes
  useEffect(() => {
    setSearchTerm(playerName || '');
  }, [playerName]);

  // Debounced player search
  useEffect(() => {
    if (!searchTerm || searchTerm.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      searchPlayers(searchTerm.trim(), { position: positionFilter })
        .then((res) => {
          setSearchResults(res.players || []);
          setIsSearching(false);
        })
        .catch(() => {
          setSearchResults([]);
          setIsSearching(false);
        });
    }, 150);

    return () => clearTimeout(timer);
  }, [searchTerm, positionFilter]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (player) => {
    const chosenName = player.name;
    setPlayerName(chosenName);
    setSearchTerm(chosenName);
    setDropdownOpen(false);
    if (onSelectPlayer) {
      onSelectPlayer(chosenName);
    } else if (onCompare) {
      onCompare();
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    setSearchResults([]);
    setDropdownOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (searchResults.length > 0) {
        handleSelect(searchResults[0]);
      } else if (searchTerm.trim()) {
        const customName = searchTerm.trim();
        setPlayerName(customName);
        setDropdownOpen(false);
        if (onSelectPlayer) {
          onSelectPlayer(customName);
        } else if (onCompare) {
          onCompare();
        }
      }
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  const teamData = TEAM_INFO[meta?.team] || {};
  const isStarter = meta?.games_played >= 10;

  return (
    <div
      className={`comparison-player-card glass-panel ${dropdownOpen ? 'dropdown-active' : ''}`}
      style={{
        borderColor: `${teamColor}40`,
        boxShadow: `0 8px 32px -8px rgba(0, 0, 0, 0.7), 0 0 20px ${teamColor}15`,
        zIndex: dropdownOpen ? 120 : (slot === 1 ? 5 : 4),
      }}
    >
      {/* Top Accent Strip */}
      <div
        className="comparison-player-accent"
        style={{ background: `linear-gradient(90deg, ${teamColor}, transparent)` }}
      />

      {/* Card Header & Search Box */}
      <div className="comparison-card-top">
        <div className="comparison-slot-pill">
          <span>SLOT {slot}</span>
          {positionFilter && (
            <span className="comparison-filter-tag">Locked to {positionFilter}</span>
          )}
        </div>

        {/* Typeahead Search Input */}
        <div className="comparison-search-wrapper" ref={searchContainerRef}>
          <div className="comparison-search-box">
            <Search size={15} className="comparison-search-icon" />
            <input
              type="text"
              placeholder={`Search starter or backup ${positionFilter ? `(${positionFilter})` : 'player'}…`}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => {
                if (searchTerm.trim().length >= 2) setDropdownOpen(true);
              }}
              onKeyDown={handleKeyDown}
            />
            {isSearching && <Loader2 size={14} className="comparison-search-spinner animate-spin" />}
            {searchTerm && !isSearching && (
              <button
                type="button"
                className="comparison-search-clear"
                onClick={handleClear}
                title="Clear input"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown with High z-index & Crisp Spacing */}
          {dropdownOpen && (
            <div className="comparison-search-dropdown glass-panel">
              {searchResults.length > 0 ? (
                <>
                  <div className="comparison-dropdown-header">
                    <span>{searchResults.length} players found</span>
                    <span className="comparison-dropdown-hint">Click player to select</span>
                  </div>
                  <div className="comparison-dropdown-list">
                    {searchResults.map((player) => {
                      const isSelected = player.name.toLowerCase() === (meta?.name || '').toLowerCase();
                      const playerTeam = TEAM_INFO[player.team] || {};
                      return (
                        <div
                          key={`${player.player_id}-${player.name}`}
                          className={`comparison-dropdown-item ${isSelected ? 'selected' : ''}`}
                          onMouseDown={(e) => {
                            // Immediate registration on mouse down, avoiding input blur race conditions
                            e.preventDefault();
                            handleSelect(player);
                          }}
                        >
                          <TeamBadge abbr={player.team} size={32} />
                          <div className="comparison-dropdown-player-info">
                            <div className="comparison-dropdown-player-name">
                              <span>{player.name}</span>
                              {isSelected && <Check size={13} className="comparison-check-icon" />}
                            </div>
                            <div className="comparison-dropdown-player-subrow">
                              <span className="comparison-meta-pos">{player.position || 'NFL'}</span>
                              <span className="comparison-meta-dot">•</span>
                              <span className="comparison-meta-team">{playerTeam.name || player.team || 'NFL'}</span>
                              <span className="comparison-meta-dot">•</span>
                              <span className="comparison-games-count">{player.games_played} GP</span>
                            </div>
                          </div>
                          <div className="comparison-dropdown-player-role">
                            <span
                              className={`comparison-role-badge ${player.is_starter ? 'starter' : 'backup'}`}
                            >
                              {player.is_starter ? 'Starter' : 'Backup'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : searchTerm.trim().length >= 2 && !isSearching ? (
                <div className="comparison-dropdown-empty">
                  <User size={20} />
                  <span>No players matching "{searchTerm}"</span>
                  {positionFilter && (
                    <span className="comparison-dropdown-empty-sub">
                      Position lock active ({positionFilter})
                    </span>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Player Identity Banner */}
      <div className="comparison-player-hero">
        <div
          className="comparison-hero-badge-wrap"
          style={{
            boxShadow: `0 0 30px ${teamColor}33`,
          }}
        >
          <TeamBadge abbr={meta?.team} size={64} />
        </div>

        <div className="comparison-hero-info">
          <div className="comparison-hero-team-row">
            <span className="comparison-hero-team-name" style={{ color: teamColor }}>
              {teamData.name || meta?.team || 'NFL Franchise'}
            </span>
            {meta?.position && (
              <span className="comparison-pos-pill" style={{ borderColor: `${teamColor}55` }}>
                {meta.position}
              </span>
            )}
          </div>

          <h2 className="comparison-hero-player-name">{meta?.name || playerName || 'Select Player'}</h2>

          <div className="comparison-hero-tags">
            <span className={`comparison-role-badge ${isStarter ? 'starter' : 'backup'}`}>
              {isStarter ? 'Starter' : 'Backup / Rotational'}
            </span>
            <span className="comparison-hero-stat-tag">
              <strong>{meta?.games_played ?? '—'}</strong> Games Active
            </span>
            {meta?.position_group && (
              <span className="comparison-hero-stat-tag">
                Group: <strong>{meta.position_group}</strong>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
