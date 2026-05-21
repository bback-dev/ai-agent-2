const STATUS_CONFIG = {
  IDLE: {
    label: 'IDLE',
    color: 'var(--status-idle)',
    bg: 'var(--status-idle-bg)',
    indicator: 'hollow',
    animation: null,
    weight: 400,
    badgeAnim: null,
  },
  RUNNING: {
    label: 'RUNNING',
    color: 'var(--status-running)',
    bg: 'var(--status-running-bg)',
    indicator: 'solid-circle',
    animation: 'pulse-ring 1.5s infinite',
    weight: 600,
    badgeAnim: null,
  },
  ERROR: {
    label: 'ERROR',
    color: 'var(--status-error)',
    bg: 'var(--status-error-bg)',
    indicator: 'diamond',
    animation: null,
    weight: 700,
    badgeAnim: 'vibrate 0.4s ease-in-out infinite',
  },
  PENDING: {
    label: 'PENDING',
    color: 'var(--status-pending)',
    bg: 'var(--status-pending-bg)',
    indicator: 'dashed',
    animation: 'blink-slow 2s ease-in-out infinite',
    weight: 500,
    badgeAnim: null,
  },
  IN_PROGRESS: {
    label: 'IN PROG',
    color: 'var(--status-in-progress)',
    bg: 'var(--status-in-progress-bg)',
    indicator: 'solid-circle',
    animation: 'pulse-ring-cyan 1.5s infinite',
    weight: 600,
    badgeAnim: null,
  },
  DONE: {
    label: 'DONE',
    color: 'var(--status-done)',
    bg: 'var(--status-done-bg)',
    indicator: 'solid-square',
    animation: null,
    weight: 500,
    badgeAnim: null,
  },
  FAILED: {
    label: 'FAILED',
    color: 'var(--status-failed)',
    bg: 'var(--status-failed-bg)',
    indicator: 'cross',
    animation: null,
    weight: 600,
    badgeAnim: null,
  },
};

function Indicator({ kind, color, animation, size }) {
  const dim = size === 'sm' ? 6 : 7;
  const base = {
    width: `${dim}px`,
    height: `${dim}px`,
    flexShrink: 0,
    boxSizing: 'border-box',
    animation: animation || 'none',
  };

  if (kind === 'hollow') {
    return (
      <span
        style={{
          ...base,
          borderRadius: '50%',
          border: `1px solid ${color}`,
          backgroundColor: 'transparent',
        }}
      />
    );
  }

  if (kind === 'solid-circle') {
    return (
      <span
        style={{
          ...base,
          borderRadius: '50%',
          backgroundColor: color,
        }}
      />
    );
  }

  if (kind === 'solid-square') {
    return (
      <span
        style={{
          ...base,
          backgroundColor: color,
        }}
      />
    );
  }

  if (kind === 'diamond') {
    return (
      <span
        style={{
          ...base,
          backgroundColor: color,
          transform: 'rotate(45deg)',
        }}
      />
    );
  }

  if (kind === 'dashed') {
    return (
      <span
        style={{
          ...base,
          borderRadius: '50%',
          border: `1px dashed ${color}`,
          backgroundColor: 'transparent',
        }}
      />
    );
  }

  if (kind === 'cross') {
    return (
      <span
        style={{
          position: 'relative',
          width: `${dim}px`,
          height: `${dim}px`,
          flexShrink: 0,
          animation: animation || 'none',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            width: '100%',
            height: '1.5px',
            backgroundColor: color,
            transform: 'translateY(-50%) rotate(45deg)',
          }}
        />
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            width: '100%',
            height: '1.5px',
            backgroundColor: color,
            transform: 'translateY(-50%) rotate(-45deg)',
          }}
        />
      </span>
    );
  }

  return (
    <span
      style={{
        ...base,
        borderRadius: '50%',
        backgroundColor: color,
      }}
    />
  );
}

export default function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_CONFIG[status] || {
    label: status || 'UNKNOWN',
    color: 'var(--text-muted)',
    bg: 'var(--bg-overlay)',
    indicator: 'hollow',
    animation: null,
    weight: 500,
    badgeAnim: null,
  };

  const isSmall = size === 'sm';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? '6px' : '7px',
        padding: isSmall ? '3px 8px' : '5px 12px',
        fontFamily: 'var(--font-mono)',
        fontSize: isSmall ? '10px' : '11px',
        fontWeight: config.weight,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: config.color,
        backgroundColor: config.bg,
        border: `1px solid ${config.color}40`,
        borderRadius: 'var(--radius-sm)',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        animation: config.badgeAnim || 'none',
      }}
    >
      <Indicator
        kind={config.indicator}
        color={config.color}
        animation={config.animation}
        size={size}
      />
      {config.label}
    </span>
  );
}
