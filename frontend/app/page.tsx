'use client';

import { useState } from 'react';

interface ProviderResult {
  provider: string;
  model?: string;
  response?: string;
  error?: string;
}

interface CompareResponse {
  results: {
    [key: string]: ProviderResult;
  };
}

const AVAILABLE_PROVIDERS = [
  { id: 'groq', name: 'groq' },
  { id: 'mistral', name: 'mistral' },
  { id: 'gemini', name: 'gemini' },
  { id: 'openrouter', name: 'openrouter' },
];

function RobotFace({ thinking }: { thinking: boolean }) {
  return (
    <>
      <style>{`
        @keyframes eyeScan {
          0%, 100% { transform: translateX(-3px); }
          50% { transform: translateX(3px); }
        }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
        <div
          style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            backgroundColor: '#e0e7ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: '#c7d2fe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: '#4338ca',
                animation: thinking ? 'eyeScan 1s ease-in-out infinite' : 'none',
              }}
            />
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: '#4338ca',
                animation: thinking ? 'eyeScan 1s ease-in-out infinite' : 'none',
              }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '4px', height: '8px', alignItems: 'center' }}>
          {thinking ? (
            [0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  backgroundColor: '#4f46e5',
                  animation: `dotBounce 1.2s ease-in-out infinite`,
                  animationDelay: `${i * 0.15}s`,
                }}
              />
            ))
          ) : (
            <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Ready</p>
          )}
        </div>
      </div>
    </>
  );
}

// Lightweight hand-written markdown renderer.
// Handles: **bold**, ### / ## headers, * / - bullets, numbered lists, blank-line spacing.
function renderMarkdown(text: string) {
  const withBold = (str: string, keyPrefix: string) =>
    str.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={`${keyPrefix}-${j}`}>{part.slice(2, -2)}</strong>
      ) : (
        part
      )
    );

  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    const key = `line-${i}`;

    if (trimmed.startsWith('###')) {
      return (
        <p key={key} style={{ fontWeight: 700, fontSize: '1rem', margin: '0.6rem 0 0.2rem' }}>
          {withBold(trimmed.replace(/^#+\s*/, ''), key)}
        </p>
      );
    }
    if (trimmed.startsWith('##')) {
      return (
        <p key={key} style={{ fontWeight: 700, fontSize: '1.05rem', margin: '0.6rem 0 0.2rem' }}>
          {withBold(trimmed.replace(/^#+\s*/, ''), key)}
        </p>
      );
    }
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      return (
        <p key={key} style={{ margin: '0.2rem 0', paddingLeft: '1rem' }}>
          • {withBold(trimmed.slice(2), key)}
        </p>
      );
    }
    if (/^\d+\.\s/.test(trimmed)) {
      return (
        <p key={key} style={{ margin: '0.2rem 0', paddingLeft: '1rem' }}>
          {withBold(trimmed, key)}
        </p>
      );
    }
    if (trimmed === '') {
      return <div key={key} style={{ height: '0.5rem' }} />;
    }
    return (
      <p key={key} style={{ margin: '0.3rem 0' }}>
        {withBold(line, key)}
      </p>
    );
  });
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [selectedProviders, setSelectedProviders] = useState<string[]>(
    AVAILABLE_PROVIDERS.map((p) => p.id)
  );
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CompareResponse['results'] | null>(null);
  const [error, setError] = useState('');

  const toggleProvider = (id: string) => {
    setSelectedProviders((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || selectedProviders.length === 0) return;

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/compare/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, providers: selectedProviders }),
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data: CompareResponse = await res.json();
      setResults(data.results);
    } catch (err) {
      setError('Could not reach the backend. Is Django running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>
            Welcome to Ai Chat Platform
          </h1>
          <RobotFace thinking={loading} />
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask something..."
              rows={4}
              style={{
                flex: 1,
                padding: '0.75rem',
                fontSize: '1rem',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                resize: 'none',
              }}
            />
            <button
              type="submit"
              disabled={loading || selectedProviders.length === 0}
              aria-label="Compare"
              style={{
                width: '48px',
                height: '48px',
                flexShrink: 0,
                fontSize: '1.2rem',
                backgroundColor: loading ? '#a5b4fc' : '#4f46e5',
                color: '#fff',
                border: 'none',
                borderRadius: '14px',
                cursor: loading || selectedProviders.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? '...' : '→'}
            </button>
          </div>

          <div style={{ position: 'relative', marginTop: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setIsSelectOpen((prev) => !prev)}
              style={{
                padding: '0.5rem 0.9rem',
                fontSize: '0.9rem',
                fontWeight: 500,
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                backgroundColor: '#fff',
                cursor: 'pointer',
              }}
            >
              ✨ Select AI ({selectedProviders.length}) {isSelectOpen ? '▲' : '▼'}
            </button>

            {isSelectOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: '0.25rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  backgroundColor: '#fff',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                  zIndex: 10,
                  minWidth: '160px',
                }}
              >
                {AVAILABLE_PROVIDERS.map((p) => (
                  <label
                    key={p.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedProviders.includes(p.id)}
                      onChange={() => toggleProvider(p.id)}
                    />
                    {p.name}
                  </label>
                ))}
              </div>
            )}
          </div>

          {selectedProviders.length === 0 && (
            <p style={{ color: 'red', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Select at least one model.
            </p>
          )}
        </form>

        {error && <p style={{ color: 'red', marginTop: '1.5rem' }}>{error}</p>}
      </div>

      {results && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1rem',
            marginTop: '2rem',
          }}
        >
          {Object.entries(results).map(([name, result]) => (
            <div
              key={name}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                padding: '1rem',
              }}
            >
              <h2 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {name}
              </h2>
              {result.error ? (
                <p style={{ color: 'red' }}>Error: {result.error}</p>
              ) : (
                <div style={{ fontSize: '0.95rem' }}>
                  {result.response && renderMarkdown(result.response)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <footer style={{ textAlign: 'center', marginTop: '3rem', fontSize: '0.8rem', color: '#999' }}>
        Created by Amit
      </footer>
    </main>
  );
}