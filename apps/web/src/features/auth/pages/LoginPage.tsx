import { Boxes, Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../app/providers';
import { ApiClientError } from '../../../shared/api/client';
import { Button, ErrorBanner, Input } from '../../../shared/ui';
import { loginRequest } from '../api/auth.api';

export function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await loginRequest({ email: email.trim(), password });
      setUser(result.user);
      navigate('/stocks', { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError({ code: err.code, message: err.message });
      } else {
        setError({ code: 'ERR_NETWORK', message: 'Tidak dapat terhubung ke server.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-bg)',
        padding: 24,
        gap: 20,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          boxShadow: '0 4px 16px rgba(23, 33, 43, 0.06)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: 4,
            backgroundColor: 'var(--color-primary)',
          }}
        />

        <form
          onSubmit={handleSubmit}
          style={{
            padding: '28px 28px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius)',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Boxes size={20} strokeWidth={1.75} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: 20,
                  lineHeight: '26px',
                  fontWeight: 600,
                  margin: 0,
                  color: 'var(--color-text)',
                }}
              >
                Inventory Internal
              </h1>
              <p
                style={{
                  margin: '2px 0 0',
                  fontSize: 13,
                  lineHeight: '18px',
                  color: 'var(--color-muted)',
                }}
              >
                Masuk untuk mengelola stok &amp; gudang
              </p>
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: 'var(--color-border)' }} />

          {error && <ErrorBanner code={error.code} message={error.message} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Input
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="nama@inventory.local"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              style={{ padding: '10px 12px' }}
            />

            <div style={{ position: 'relative' }}>
              <Input
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                style={{ padding: '10px 40px 10px 12px', width: '100%' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isSubmitting}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                style={{
                  position: 'absolute',
                  right: 8,
                  bottom: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 28,
                  height: 28,
                  padding: 0,
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--color-muted)',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  borderRadius: 'var(--radius)',
                }}
              >
                {showPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {isSubmitting ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <div
          style={{
            padding: '12px 28px',
            backgroundColor: 'var(--color-bg)',
            borderTop: '1px solid var(--color-border)',
            fontSize: 12,
            color: 'var(--color-muted)',
            textAlign: 'center',
          }}
        >
          Akses khusus Admin &amp; Supervisor
        </div>
      </div>
    </div>
  );
}
