'use client';
// DevToolbar.js — Dev-only inspect tool for Next.js
// Adapted from Claude Opus 4.8's TypeScript original for Next.js 14 App Router (JavaScript)
// Self-disables in production via process.env.NODE_ENV check.
import { useState, useEffect, useRef, useCallback } from 'react';

/* -------------------------------------------------------------------------- */
/*                                 Helpers                                     */
/* -------------------------------------------------------------------------- */

function getCssSelector(el) {
  const path = [];
  let current = el;
  while (current && current.nodeType === Node.ELEMENT_NODE && current !== document.documentElement) {
    let selector = current.nodeName.toLowerCase();
    if (current.id) { selector += `#${CSS.escape(current.id)}`; path.unshift(selector); break; }
    const classes = Array.from(current.classList).filter(Boolean).slice(0, 2);
    if (classes.length) selector += '.' + classes.map(c => CSS.escape(c)).join('.');
    let nth = 1; let sib = current.previousElementSibling;
    while (sib) { if (sib.nodeName === current.nodeName) nth++; sib = sib.previousElementSibling; }
    selector += `:nth-of-type(${nth})`;
    path.unshift(selector); current = current.parentElement;
    if (path.length >= 6) break;
  }
  return path.join(' > ');
}

function captureElement(el) {
  const rect = el.getBoundingClientRect();
  const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 140);
  return { tag: el.nodeName.toLowerCase(), classes: Array.from(el.classList).join(' '), selector: getCssSelector(el), text, rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height } };
}

function formatChangeRequest(el, description) {
  const desc = description.trim();
  return [
    '## UI Change Request', '',
    `**Element:** \`<${el.tag}>\``,
    `**CSS selector:** \`${el.selector}\``,
    `**Classes:** ${el.classes ? `\`${el.classes}\`` : '(none)'}`,
    `**Text content:** ${el.text ? `"${el.text}"` : '(empty)'}`,
    `**Size / position:** ${Math.round(el.rect.width)}\u00d7${Math.round(el.rect.height)}px at (${Math.round(el.rect.left)}, ${Math.round(el.rect.top)})`,
    '', '**Requested change:**',
    desc || '_(describe what you want changed)_',
  ].join('\n');
}

async function copyToClipboard(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
  }
}

const DetailRow = ({ label, children }) => (
  <div className="flex gap-2">
    <span className="w-16 shrink-0" style={{ color: '#64748b' }}>{label}</span>
    <span className="flex-1">{children}</span>
  </div>
);

/* -------------------------------------------------------------------------- */
/*                                Component                                    */
/* -------------------------------------------------------------------------- */

const ACCENT = '#8B5CF6';

const DevToolbar = () => {
  if (process.env.NODE_ENV !== 'development') return null;

  const rootRef = useRef(null);
  const iframeRef = useRef(null);
  const [inspecting, setInspecting] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [captured, setCaptured] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [copied, setCopied] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState(null);
  const [iframeLoading, setIframeLoading] = useState(false);
  const [isSameOrigin, setIsSameOrigin] = useState(false);
  const [iframeCollapsed, setIframeCollapsed] = useState(false);
  const [capturedFromIframe, setCapturedFromIframe] = useState(null);

  const isOwnElement = useCallback(
    (node) => node instanceof Node ? !!rootRef.current?.contains(node) : false,
    [],
  );

  const handleMouseMove = useCallback((e) => {
    const target = e.target;
    if (!target || isOwnElement(target)) { setHovered(null); return; }
    setHovered({ rect: target.getBoundingClientRect(), tag: target.nodeName.toLowerCase(), classes: Array.from(target.classList).slice(0, 3).join(' '), text: (target.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) });
  }, [isOwnElement]);

  const handleClick = useCallback((e) => {
    const target = e.target;
    if (!target || isOwnElement(target)) return;
    e.preventDefault(); e.stopPropagation();
    const snapshot = captureElement(target);
    setCaptured(snapshot); setPanelOpen(true); setCopied(false); setCapturedFromIframe(null);
    if (e.shiftKey) { void copyToClipboard(formatChangeRequest(snapshot, '')); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }
  }, [isOwnElement]);

  const handleKeyDown = useCallback((e) => { if (e.key === 'Escape') setInspecting(false); }, []);

  useEffect(() => {
    if (!inspecting) { setHovered(null); return; }
    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKeyDown, true);
    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = 'crosshair';
    document.body.style.userSelect = 'none';
    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
    };
  }, [inspecting, handleMouseMove, handleClick, handleKeyDown]);

  const handleLoadUrl = useCallback(() => {
    const trimmed = urlInput.trim();
    if (!/^https?:\/\//i.test(trimmed)) { setUrlError('URL must start with http:// or https://'); return; }
    setUrlError(null); setIframeLoading(true);
    try { setIsSameOrigin(new URL(trimmed).origin === window.location.origin); } catch { setIsSameOrigin(false); }
    setPreviewUrl(trimmed); setPanelOpen(true);
  }, [urlInput]);

  useEffect(() => {
    if (!inspecting || !previewUrl || !isSameOrigin || iframeCollapsed || iframeLoading) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    let highlighted = null;
    const clearHighlight = () => { if (highlighted) { highlighted.style.outline = ''; highlighted = null; } };
    const onMove = (e) => { const t = e.target; if (!t || t === highlighted) return; clearHighlight(); t.style.outline = `2px solid ${ACCENT}`; highlighted = t; };
    const onClick = (e) => { e.preventDefault(); e.stopPropagation(); const t = e.target; if (!t) return; setCaptured(captureElement(t)); setCapturedFromIframe(previewUrl); setCopied(false); clearHighlight(); };
    doc.addEventListener('mousemove', onMove, true);
    doc.addEventListener('click', onClick, true);
    return () => { doc.removeEventListener('mousemove', onMove, true); doc.removeEventListener('click', onClick, true); clearHighlight(); };
  }, [inspecting, previewUrl, isSameOrigin, iframeCollapsed, iframeLoading]);

  const combinedOutput = captured ? formatChangeRequest(captured, description) : '';
  const handleCopyToChat = useCallback(async () => {
    if (!combinedOutput) return;
    await copyToClipboard(combinedOutput); setCopied(true); window.setTimeout(() => setCopied(false), 1500);
  }, [combinedOutput]);

  const tooltipStyle = hovered ? { top: hovered.rect.top > 40 ? hovered.rect.top - 34 : hovered.rect.bottom + 8, left: Math.max(8, Math.min(hovered.rect.left, window.innerWidth - 300)) } : undefined;

  return (
    <div ref={rootRef} style={{ fontFamily: 'Inter, sans-serif', position: 'relative', zIndex: 2147483647 }}>
      {inspecting && hovered && (
        <>
          <div style={{ position: 'fixed', zIndex: 2147483646, pointerEvents: 'none', top: hovered.rect.top, left: hovered.rect.left, width: hovered.rect.width, height: hovered.rect.height, outline: `2px solid ${ACCENT}`, outlineOffset: '1px', background: 'rgba(139,92,246,0.12)', boxShadow: '0 0 0 4px rgba(139,92,246,0.15)', borderRadius: '2px' }} />
          <div style={{ position: 'fixed', zIndex: 2147483647, pointerEvents: 'none', display: 'flex', maxWidth: '290px', alignItems: 'center', gap: '4px', overflow: 'hidden', whiteSpace: 'nowrap', borderRadius: '6px', border: '1px solid rgba(139,92,246,0.4)', background: '#090D16', padding: '2px 8px', fontSize: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', ...tooltipStyle }}>
            <span style={{ fontWeight: 600, color: ACCENT }}>{hovered.tag}</span>
            {hovered.classes && <span style={{ color: '#34d399', overflow: 'hidden', textOverflow: 'ellipsis' }}>.{hovered.classes.split(' ').join('.')}</span>}
            {hovered.text && <span style={{ color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis' }}>"{hovered.text}"</span>}
          </div>
        </>
      )}
      {inspecting && (
        <div style={{ position: 'fixed', top: '16px', left: '50%', transform: 'translateX(-50%)', zIndex: 2147483647, display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '9999px', border: '1px solid rgba(139,92,246,0.5)', background: '#090D16', padding: '6px 12px', fontSize: '12px', fontWeight: 500, color: '#e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          <span style={{ position: 'relative', display: 'flex', width: '8px', height: '8px' }}>
            <span style={{ position: 'absolute', display: 'inline-flex', width: '100%', height: '100%', borderRadius: '50%', background: ACCENT, opacity: 0.75, animation: 'ping 1s cubic-bezier(0,0,0.2,1) infinite' }} />
            <span style={{ position: 'relative', display: 'inline-flex', width: '8px', height: '8px', borderRadius: '50%', background: ACCENT }} />
          </span>
          Inspect mode — click any element
          <span style={{ marginLeft: '4px', borderRadius: '4px', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', fontSize: '10px', color: '#94a3b8' }}>ESC to exit</span>
        </div>
      )}
      <button type="button" onClick={() => setInspecting(v => !v)}
        style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 2147483647, display: 'flex', alignItems: 'center', gap: '8px', borderRadius: '9999px', padding: '10px 16px', fontSize: '14px', fontWeight: 600, color: '#fff', background: inspecting ? ACCENT : `${ACCENT}e6`, border: 'none', cursor: 'pointer', boxShadow: '0 10px 25px rgba(0,0,0,0.4)', transition: 'transform 0.15s, box-shadow 0.15s', outline: inspecting ? `2px solid ${ACCENT}` : 'none' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /><circle cx="12" cy="12" r="3.5" /></svg>
        {inspecting ? 'Inspecting\u2026' : 'Inspect'}
      </button>
      <div style={{ position: 'fixed', right: 0, top: 0, zIndex: 2147483647, display: 'flex', height: '100%', width: '380px', maxWidth: '90vw', flexDirection: 'column', borderLeft: '1px solid rgba(255,255,255,0.1)', background: '#090D16', color: '#e2e8f0', boxShadow: '-20px 0 60px rgba(0,0,0,0.5)', transition: 'transform 0.3s ease-out', transform: panelOpen ? 'translateX(0)' : 'translateX(100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ width: '10px', height: '10px', borderRadius: '50%', background: ACCENT, display: 'inline-block' }} /><h2 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Change Request</h2></div>
          <button type="button" onClick={() => setPanelOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px', borderRadius: '6px' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="text" value={urlInput} onChange={e => setUrlInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLoadUrl()} placeholder="https://example.com \u2014 load any URL" style={{ flex: 1, borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)', background: '#0E1320', padding: '4px 8px', fontSize: '12px', color: '#f1f5f9', outline: 'none' }} />
            <button onClick={handleLoadUrl} style={{ borderRadius: '4px', background: ACCENT, border: 'none', padding: '4px 12px', fontSize: '12px', fontWeight: 500, color: '#fff', cursor: 'pointer' }}>Load</button>
            {previewUrl && <button onClick={() => setIframeCollapsed(c => !c)} style={{ borderRadius: '4px', background: 'rgba(255,255,255,0.1)', border: 'none', padding: '4px 8px', fontSize: '12px', color: '#cbd5e1', cursor: 'pointer' }}>{iframeCollapsed ? '\u25b8' : '\u25be'}</button>}
          </div>
          {urlError && <span style={{ fontSize: '11px', color: '#f87171' }}>{urlError}</span>}
        </div>
        {previewUrl && !iframeCollapsed && (
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', borderBottom: '1px solid rgba(255,255,255,0.1)', height: '55%' }}>
            {iframeLoading && <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(9,13,22,0.8)' }}><div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.2)', borderTopColor: ACCENT, animation: 'spin 0.8s linear infinite' }} /></div>}
            {!isSameOrigin && <div style={{ background: 'rgba(120,53,15,0.3)', padding: '4px 8px', fontSize: '11px', color: '#fcd34d' }}>\u26a0 Cross-origin \u2014 visual preview only</div>}
            {isSameOrigin && <div style={{ background: 'rgba(6,78,59,0.3)', padding: '4px 8px', fontSize: '11px', color: '#6ee7b7' }}>\u2713 Same-origin \u2014 inspection enabled</div>}
            <iframe ref={iframeRef} src={previewUrl} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" title="URL preview" onLoad={() => { setIframeLoading(false); try { setIsSameOrigin(!!iframeRef.current?.contentDocument); } catch { setIsSameOrigin(false); } }} style={{ flex: 1, width: '100%', border: 'none', background: '#fff' }} />
          </div>
        )}
        <div style={previewUrl && !iframeCollapsed ? { height: '45%', overflowY: 'auto', display: 'flex', flexDirection: 'column' } : { flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {capturedFromIframe && <div style={{ borderRadius: '4px', background: 'rgba(30,58,138,0.3)', padding: '4px 8px', fontSize: '11px', color: '#93c5fd' }}>\ud83d\udccd From iframe: {capturedFromIframe}</div>}
            {!captured ? (
              <div style={{ marginTop: '40px', textAlign: 'center', fontSize: '14px', color: '#64748b' }}>
                <p style={{ marginBottom: '4px', color: '#94a3b8' }}>No element captured yet.</p>
                <p>Enable <span style={{ color: ACCENT }}>Inspect</span> and click any element.</p>
                <p style={{ marginTop: '12px', fontSize: '11px', color: '#475569' }}>Tip: <kbd style={{ borderRadius: '4px', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', color: '#94a3b8' }}>Shift+Click</kbd> to copy instantly</p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', padding: '12px', fontSize: '12px' }}>
                  <DetailRow label="Tag"><code style={{ color: ACCENT }}>&lt;{captured.tag}&gt;</code></DetailRow>
                  <DetailRow label="Selector"><code style={{ color: '#34d399', wordBreak: 'break-all' }}>{captured.selector}</code></DetailRow>
                  <DetailRow label="Classes"><span style={{ color: '#cbd5e1', wordBreak: 'break-all' }}>{captured.classes || '(none)'}</span></DetailRow>
                  <DetailRow label="Text"><span style={{ color: '#cbd5e1' }}>{captured.text ? `"${captured.text}"` : '(empty)'}</span></DetailRow>
                  <DetailRow label="Box"><span style={{ color: '#cbd5e1' }}>{Math.round(captured.rect.width)}\u00d7{Math.round(captured.rect.height)} @ ({Math.round(captured.rect.left)}, {Math.round(captured.rect.top)})</span></DetailRow>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', fontWeight: 500, color: '#94a3b8' }}>What would you like changed?</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Make this button larger\u2026" rows={4} style={{ width: '100%', resize: 'vertical', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#0E1320', padding: '8px 12px', fontSize: '14px', color: '#e2e8f0', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <p style={{ marginBottom: '6px', fontSize: '12px', fontWeight: 500, color: '#94a3b8' }}>Output preview</p>
                  <pre style={{ maxHeight: '176px', overflow: 'auto', whiteSpace: 'pre-wrap', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: '#0E1320', padding: '12px', fontSize: '11px', lineHeight: '1.6', color: '#cbd5e1' }}>{combinedOutput}</pre>
                </div>
              </>
            )}
          </div>
        </div>
        {captured && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '16px' }}>
            <button type="button" onClick={handleCopyToChat} style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'center', gap: '8px', borderRadius: '8px', padding: '10px 16px', fontSize: '14px', fontWeight: 600, color: '#fff', background: copied ? '#059669' : ACCENT, border: 'none', cursor: 'pointer', transition: 'background 0.2s' }}>
              {copied ? (<><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>Copied!</>) : (<><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>Copy to Chat</>)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DevToolbar;
