import { useState } from 'react';

/**
 * Explainable AI Panel — Shows AI-generated explanation of algorithm decisions.
 * Renders markdown-like content with styled sections.
 */
export default function ExplainPanel({ explanation, loading, onRequestExplain, onClose }) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Simple markdown renderer for bold, bullets, headings
  const renderMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} style={{ height: 8 }} />;

      // Headings
      if (trimmed.startsWith('## ')) {
        return (
          <h3 key={i} style={{
            fontSize: 'var(--fs-base)', fontWeight: 700, color: 'var(--accent-cyan)',
            margin: '16px 0 6px', borderBottom: '1px solid var(--border-primary)',
            paddingBottom: 4,
          }}>
            {processBold(trimmed.slice(3))}
          </h3>
        );
      }
      if (trimmed.startsWith('# ')) {
        return (
          <h2 key={i} style={{
            fontSize: 'var(--fs-md)', fontWeight: 800, color: 'var(--text-primary)',
            margin: '12px 0 8px',
            background: 'var(--gradient-header)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
          }}>
            {processBold(trimmed.slice(2))}
          </h2>
        );
      }

      // Numbered list
      if (/^\d+\.\s/.test(trimmed)) {
        return (
          <div key={i} style={{
            display: 'flex', gap: 8, marginBottom: 4, fontSize: 'var(--fs-sm)',
            color: 'var(--text-primary)', lineHeight: 1.6,
          }}>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 700, minWidth: 18 }}>
              {trimmed.match(/^\d+/)[0]}.
            </span>
            <span>{processBold(trimmed.replace(/^\d+\.\s*/, ''))}</span>
          </div>
        );
      }

      // Bullet points
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={i} style={{
            display: 'flex', gap: 8, marginBottom: 3, fontSize: 'var(--fs-sm)',
            color: 'var(--text-primary)', paddingLeft: 4, lineHeight: 1.6,
          }}>
            <span style={{ color: 'var(--accent-green)', fontSize: '8px', marginTop: 7 }}>●</span>
            <span>{processBold(trimmed.slice(2))}</span>
          </div>
        );
      }

      // Regular paragraph
      return (
        <p key={i} style={{
          fontSize: 'var(--fs-sm)', color: 'var(--text-primary)',
          lineHeight: 1.65, marginBottom: 4,
        }}>
          {processBold(trimmed)}
        </p>
      );
    });
  };

  // Process **bold** text
  const processBold = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className="glass-panel animate-fade-in" style={{
      position: 'fixed', bottom: 16, right: 16,
      width: isExpanded ? 480 : 200, maxHeight: isExpanded ? '70vh' : 48,
      zIndex: 200,
      display: 'flex', flexDirection: 'column',
      transition: 'all var(--transition-slow)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-elevated), 0 0 40px rgba(0, 240, 255, 0.1)',
      border: '1px solid var(--border-active)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 16px',
        borderBottom: isExpanded ? '1px solid var(--border-primary)' : 'none',
        cursor: 'pointer', flexShrink: 0,
        background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.06), rgba(168, 85, 247, 0.06))',
      }} onClick={() => setIsExpanded(!isExpanded)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '16px' }}>🧠</span>
          <span style={{
            fontSize: 'var(--fs-sm)', fontWeight: 700, color: 'var(--accent-cyan)',
            letterSpacing: '0.06em',
          }}>
            AI EXPLANATION
          </span>
          {loading && (
            <span className="animate-pulse" style={{
              fontSize: 'var(--fs-xs)', color: 'var(--accent-orange)',
            }}>
              thinking...
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {!explanation && !loading && (
            <button className="btn btn-sm btn-primary" onClick={(e) => {
              e.stopPropagation();
              onRequestExplain?.();
            }} style={{ fontSize: '10px', padding: '3px 10px' }}>
              Explain
            </button>
          )}
          <button className="btn btn-sm btn-icon" onClick={(e) => {
            e.stopPropagation();
            onClose?.();
          }} style={{ fontSize: '10px', padding: '3px 6px' }}>
            ✕
          </button>
        </div>
      </div>

      {/* Body */}
      {isExpanded && (
        <div style={{
          flex: 1, overflowY: 'auto', padding: '12px 16px',
        }}>
          {loading && !explanation && (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              gap: 12, padding: 32, color: 'var(--text-secondary)',
            }}>
              <div className="animate-pulse" style={{ fontSize: 32 }}>🧠</div>
              <span style={{ fontSize: 'var(--fs-sm)' }}>
                Analyzing algorithm decisions...
              </span>
              <div className="util-bar" style={{ width: '60%', height: 3 }}>
                <div className="util-bar-fill animate-pulse" style={{
                  width: '80%', background: 'var(--accent-cyan)',
                }} />
              </div>
            </div>
          )}

          {explanation && renderMarkdown(explanation)}

          {!explanation && !loading && (
            <div style={{
              textAlign: 'center', padding: 24, color: 'var(--text-dimmed)',
              fontSize: 'var(--fs-sm)',
            }}>
              Click <strong style={{ color: 'var(--accent-cyan)' }}>Explain</strong> to get an
              AI-powered analysis of the algorithm's decisions.
            </div>
          )}
        </div>
      )}

      {/* Footer with regenerate */}
      {isExpanded && explanation && (
        <div style={{
          padding: '8px 16px', borderTop: '1px solid var(--border-primary)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '9px', color: 'var(--text-dimmed)' }}>
            Powered by Groq • openai/gpt-oss-120b
          </span>
          <button className="btn btn-sm" onClick={onRequestExplain}
            disabled={loading} style={{ fontSize: '10px', padding: '3px 10px' }}>
            🔄 Regenerate
          </button>
        </div>
      )}
    </div>
  );
}
