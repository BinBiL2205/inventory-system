export interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div
      style={{
        padding: 32,
        textAlign: 'center',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius)',
      }}
    >
      <p style={{ margin: '0 0 4px', fontWeight: 600, color: 'var(--color-text)' }}>{title}</p>
      {description && (
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>{description}</p>
      )}
    </div>
  );
}
