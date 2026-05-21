import { useState } from 'react';

function CornerBracket({ position, color }) {
  const size = 8;
  const thickness = 1;
  const offset = -1;

  const positions = {
    tl: { top: offset, left: offset, borderTop: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` },
    tr: { top: offset, right: offset, borderTop: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` },
    bl: { bottom: offset, left: offset, borderBottom: `${thickness}px solid ${color}`, borderLeft: `${thickness}px solid ${color}` },
    br: { bottom: offset, right: offset, borderBottom: `${thickness}px solid ${color}`, borderRight: `${thickness}px solid ${color}` },
  };

  return (
    <span
      style={{
        position: 'absolute',
        width: `${size}px`,
        height: `${size}px`,
        pointerEvents: 'none',
        ...positions[position],
      }}
    />
  );
}

export default function Card({
  children,
  style = {},
  onClick,
  hover = false,
  accent = false,
  className = '',
}) {
  const [isHovered, setIsHovered] = useState(false);

  const isInteractive = Boolean(onClick) || hover;
  const showCorners = accent || (isInteractive && isHovered);
  const cornerColor = accent ? 'var(--accent)' : 'rgba(255,255,255,0.25)';

  const borderColor = accent
    ? 'var(--border-accent)'
    : isHovered && isInteractive
      ? 'rgba(255,255,255,0.14)'
      : 'var(--border)';

  const backgroundColor = isHovered && isInteractive
    ? 'var(--bg-hover)'
    : 'var(--bg-card)';

  return (
    <div
      className={className}
      onClick={onClick}
      onMouseEnter={() => isInteractive && setIsHovered(true)}
      onMouseLeave={() => isInteractive && setIsHovered(false)}
      style={{
        position: 'relative',
        backgroundColor,
        border: `1px solid ${borderColor}`,
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-6)',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        transition:
          'border-color var(--transition-fast), background-color var(--transition-fast), box-shadow var(--transition-base), transform var(--transition-fast)',
        boxShadow: accent
          ? 'var(--accent-glow)'
          : isHovered && isInteractive
            ? '0 4px 24px rgba(0, 0, 0, 0.35)'
            : 'none',
        transform: isHovered && isInteractive ? 'translateY(-1px)' : 'translateY(0)',
        ...style,
      }}
    >
      {accent && (
        <span
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background:
              'linear-gradient(90deg, transparent, var(--accent), transparent)',
            pointerEvents: 'none',
          }}
        />
      )}

      {showCorners && (
        <>
          <CornerBracket position="tl" color={cornerColor} />
          <CornerBracket position="tr" color={cornerColor} />
          <CornerBracket position="bl" color={cornerColor} />
          <CornerBracket position="br" color={cornerColor} />
        </>
      )}

      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}
