import type { BadgeTone } from '@repo/contracts';
import type { ReactNode } from 'react';

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

const TONE_COLORS: Record<BadgeTone, string> = {
  primary: 'var(--color-primary)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-danger)',
  neutral: 'var(--color-muted)',
};

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 'var(--radius)',
        border: `1px solid ${TONE_COLORS[tone]}`,
        color: TONE_COLORS[tone],
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '16px',
      }}
    >
      {children}
    </span>
  );
}
