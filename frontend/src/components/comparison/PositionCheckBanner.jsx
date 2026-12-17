import React from 'react';
import { CheckCircle2, AlertTriangle, GitMerge, Lock, Unlock } from 'lucide-react';

export const PositionCheckBanner = ({ posCheck, lockPosition, setLockPosition }) => {
  if (!posCheck) return null;

  const isMatch = posCheck.status === 'match';
  const isGroupMatch = posCheck.status === 'group_match';
  const isMismatch = posCheck.status === 'mismatch';

  let bannerClass = 'comparison-banner-match';
  let Icon = CheckCircle2;
  let statusBadge = 'VERIFIED POSITION MATCH';
  let badgeColor = '#10b981';

  if (isGroupMatch) {
    bannerClass = 'comparison-banner-group';
    Icon = GitMerge;
    statusBadge = 'COMPATIBLE POSITION FAMILY';
    badgeColor = '#38bdf8';
  } else if (isMismatch) {
    bannerClass = 'comparison-banner-mismatch';
    Icon = AlertTriangle;
    statusBadge = 'CROSS-POSITION COMPARISON';
    badgeColor = '#f59e0b';
  }

  return (
    <div className={`comparison-pos-banner glass-panel ${bannerClass}`}>
      <div className="comparison-banner-left">
        <div className="comparison-banner-icon-wrap" style={{ color: badgeColor, background: `${badgeColor}20` }}>
          <Icon size={20} />
        </div>
        <div className="comparison-banner-text">
          <div className="comparison-banner-badge-row">
            <span
              className="comparison-banner-status-tag"
              style={{ color: badgeColor, borderColor: `${badgeColor}50`, background: `${badgeColor}15` }}
            >
              {statusBadge}
            </span>
            <span className="comparison-banner-pos-tags">
              <strong>{posCheck.pos1 || '—'}</strong>
              <span className="comparison-banner-vs">vs</span>
              <strong>{posCheck.pos2 || '—'}</strong>
            </span>
          </div>
          <div className="comparison-banner-title">{posCheck.message}</div>
          <p className="comparison-banner-desc">
            {isMatch && 'Identical position roles. Every volume, efficiency, scoring, and situational metric is directly comparable.'}
            {isGroupMatch && 'Players share similar tactical responsibilities in the same positional unit. Metrics are unified for direct comparison.'}
            {isMismatch && 'Players play differing positions with different responsibilities. Core cross-position workload and impact metrics are shown.'}
          </p>
        </div>
      </div>

      <div className="comparison-banner-right">
        <label className="comparison-lock-toggle-label" title="When enabled, selecting Player 2 only searches players matching Player 1's position">
          <div className="comparison-lock-icon">
            {lockPosition ? <Lock size={15} color="#10b981" /> : <Unlock size={15} color="var(--text-3)" />}
          </div>
          <div className="comparison-lock-text">
            <span className="comparison-lock-title">Lock to Same Position</span>
            <span className="comparison-lock-subtitle">Enforce exact role match</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={lockPosition}
            className={`comparison-toggle-switch ${lockPosition ? 'active' : ''}`}
            onClick={() => setLockPosition(!lockPosition)}
          >
            <div className="comparison-toggle-thumb" />
          </button>
        </label>
      </div>
    </div>
  );
};
