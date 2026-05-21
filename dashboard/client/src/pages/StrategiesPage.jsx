import { useState, useEffect } from 'react';
import { getStrategies, selectStrategy } from '../api/strategies.js';

const STRATEGY_ICONS = {
  committee: '⬡',
  leader: '◈',
  solo: '◉',
  voting: '⬢',
};

function StrategyCard({ strategy, onSelect }) {
  const [clicking, setClicking] = useState(false);

  const handleClick = async () => {
    if (strategy.selected || clicking) return;
    setClicking(true);
    try {
      await onSelect(strategy.id);
    } finally {
      setClicking(false);
    }
  };

  return (
    <div
      onClick={handleClick}
      style={{
        padding: 'var(--space-6)',
        backgroundColor: strategy.selected ? 'rgba(0, 212, 255, 0.05)' : 'var(--bg-card)',
        border: strategy.selected
          ? '1px solid var(--accent)'
          : '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        cursor: strategy.selected ? 'default' : 'pointer',
        opacity: strategy.selected ? 1 : 0.55,
        transition: 'all 0.25s ease',
        position: 'relative',
        boxShadow: strategy.selected ? '0 0 20px rgba(0, 212, 255, 0.2)' : 'none',
      }}
    >
      {strategy.selected && (
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--accent)',
          letterSpacing: '0.12em',
          fontWeight: 600,
        }}>
          ACTIVE
        </div>
      )}

      <div style={{
        fontSize: '32px',
        marginBottom: 'var(--space-4)',
        opacity: strategy.selected ? 1 : 0.7,
        color: strategy.selected ? 'var(--accent)' : 'var(--text-muted)',
      }}>
        {STRATEGY_ICONS[strategy.id] || '◆'}
      </div>

      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '20px',
        fontWeight: 800,
        color: strategy.selected ? 'var(--text-primary)' : 'var(--text-secondary)',
        marginBottom: 'var(--space-3)',
        letterSpacing: '-0.01em',
      }}>
        {strategy.name}
      </div>

      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '12px',
        color: strategy.selected ? 'var(--text-secondary)' : 'var(--text-muted)',
        lineHeight: 1.7,
      }}>
        {strategy.description}
      </div>

      {!strategy.selected && (
        <div style={{
          marginTop: 'var(--space-4)',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'var(--text-muted)',
          letterSpacing: '0.1em',
        }}>
          {clicking ? 'SELECTING...' : 'CLICK TO SELECT →'}
        </div>
      )}
    </div>
  );
}

export default function StrategiesPage() {
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStrategies = async () => {
    try {
      const data = await getStrategies();
      setStrategies(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStrategies();
  }, []);

  const handleSelect = async (id) => {
    try {
      await selectStrategy(id);
      await fetchStrategies();
    } catch (err) {
      console.error(err);
    }
  };

  const activeStrategy = strategies.find(s => s.selected);

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '28px',
          fontWeight: 800,
          letterSpacing: '-0.01em',
        }}>
          MODEL STRATEGY
        </h1>

        {activeStrategy && (
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            marginTop: 'var(--space-3)',
            padding: '6px 14px',
            backgroundColor: 'var(--accent-dim)',
            border: '1px solid var(--border-accent)',
            borderRadius: 'var(--radius-sm)',
          }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--text-muted)',
              letterSpacing: '0.1em',
            }}>
              ACTIVE:
            </span>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--accent)',
              letterSpacing: '0.08em',
            }}>
              {activeStrategy.name}
            </span>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '13px' }}>
          LOADING STRATEGIES...
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 'var(--space-4)',
        }}>
          {strategies.map((strategy) => (
            <StrategyCard
              key={strategy.id}
              strategy={strategy}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
