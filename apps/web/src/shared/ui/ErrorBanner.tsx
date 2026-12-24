export interface ErrorBannerProps {
  code?: string;
  message: string;
}

export function ErrorBanner({ code, message }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      style={{
        padding: '12px 14px',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--color-danger)',
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-danger)',
        fontSize: 13,
      }}
    >
      {code && <strong style={{ marginRight: 6 }}>[{code}]</strong>}
      <span>{message}</span>
    </div>
  );
}
