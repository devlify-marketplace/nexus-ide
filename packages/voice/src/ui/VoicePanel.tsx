/**
 * @nexus/voice — UI: VoicePanel
 * Voice assistant panel with waveform visualizer, transcript stream, and controls.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { VoiceConversationTurn } from '../types/voice-types';

// ─── Waveform ─────────────────────────────────────────────────────────────────

const Waveform: React.FC<{ active: boolean; color: string }> = ({ active, color }) => {
  const bars = 24;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '32px' }}>
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          style={{
            width: '3px',
            borderRadius: '2px',
            background: color,
            height: active
              ? `${8 + Math.sin((Date.now() / 180 + i * 0.5)) * 10 + Math.random() * 8}px`
              : '4px',
            transition: active ? 'height 0.1s ease' : 'height 0.3s ease',
            opacity: active ? 0.85 : 0.3,
          }}
        />
      ))}
    </div>
  );
};

// ─── AnimatedWaveform (re-renders on rAF) ─────────────────────────────────────

const LiveWaveform: React.FC<{ active: boolean; color: string }> = ({ active, color }) => {
  const [tick, setTick] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    const animate = () => { setTick((t) => t + 1); rafRef.current = requestAnimationFrame(animate); };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active]);

  return <Waveform active={active} color={color} key={tick} />;
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const s: Record<string, any> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%',
    background: '#13131a', color: '#cdd6f4',
    fontFamily: '"Inter", "Segoe UI", sans-serif', fontSize: '13px',
  },
  header: {
    padding: '16px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a', flexShrink: 0,
    textAlign: 'center',
  },
  title: { fontWeight: 700, color: '#cba6f7', fontSize: '14px', marginBottom: '12px' },
  orb: (state: 'idle' | 'listening' | 'processing' | 'speaking'): React.CSSProperties => ({
    width: '72px', height: '72px', borderRadius: '50%', margin: '0 auto 12px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '28px',
    background:
      state === 'listening'  ? 'radial-gradient(circle, #7c6af7 0%, #5a4ad1 100%)'
      : state === 'processing' ? 'radial-gradient(circle, #f9e2af 0%, #c9a048 100%)'
      : state === 'speaking'   ? 'radial-gradient(circle, #a6e3a1 0%, #4ec947 100%)'
      : 'radial-gradient(circle, #2a2a3a 0%, #1c1c28 100%)',
    boxShadow:
      state === 'listening'  ? '0 0 24px #7c6af755'
      : state === 'speaking'   ? '0 0 24px #a6e3a155'
      : state === 'processing' ? '0 0 24px #f9e2af55'
      : 'none',
    transition: 'background 0.4s, box-shadow 0.4s',
    cursor: 'pointer',
  }),
  statusText: (state: 'idle' | 'listening' | 'processing' | 'speaking'): React.CSSProperties => ({
    fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
    color: state === 'listening' ? '#7c6af7' : state === 'speaking' ? '#a6e3a1'
      : state === 'processing' ? '#f9e2af' : '#585b70',
    marginBottom: '8px',
  }),
  controls: { display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '8px' },
  ctrlBtn: (active: boolean, color: string): React.CSSProperties => ({
    width: '34px', height: '34px', borderRadius: '50%', border: 'none',
    cursor: 'pointer', fontSize: '14px',
    background: active ? color : '#252535',
    color: active ? '#fff' : '#888',
    transition: 'background 0.2s',
  }),
  transcript: { flex: 1, overflowY: 'auto', padding: '12px 16px' },
  turn: (role: 'user' | 'assistant'): React.CSSProperties => ({
    display: 'flex', flexDirection: role === 'user' ? 'row-reverse' : 'row',
    gap: '10px', marginBottom: '12px', alignItems: 'flex-start',
  }),
  bubble: (role: 'user' | 'assistant'): React.CSSProperties => ({
    maxWidth: '75%', padding: '8px 12px', borderRadius: role === 'user' ? '14px 14px 0 14px' : '14px 14px 14px 0',
    background: role === 'user' ? '#7c6af7' : '#252535',
    color: '#cdd6f4', lineHeight: 1.5, fontSize: '13px',
  }),
  avatar: (role: 'user' | 'assistant'): React.CSSProperties => ({
    width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
    background: role === 'user' ? '#7c6af7' : '#252535',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '14px',
  }),
  interim: {
    padding: '8px 14px', color: '#585b70', fontStyle: 'italic',
    fontSize: '13px', margin: '0 0 6px',
  },
  footer: {
    padding: '8px 16px', background: '#1c1c28',
    borderTop: '1px solid #2a2a3a', flexShrink: 0,
    display: 'flex', alignItems: 'center', gap: '10px',
  },
  waveformWrapper: { flex: 1, display: 'flex', alignItems: 'center' },
};

// ─── Props & Component ────────────────────────────────────────────────────────

export type VoicePanelState = 'idle' | 'listening' | 'processing' | 'speaking';

export interface VoicePanelProps {
  state?: VoicePanelState;
  transcript?: VoiceConversationTurn[];
  interimText?: string;
  muted?: boolean;
  onToggleListen?: () => void;
  onToggleMute?: () => void;
  onClearHistory?: () => void;
  className?: string;
}

export const VoicePanel: React.FC<VoicePanelProps> = ({
  state: voiceState = 'idle',
  transcript = [],
  interimText,
  muted = false,
  onToggleListen,
  onToggleMute,
  onClearHistory,
  className,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, interimText]);

  const orbEmoji =
    voiceState === 'listening'  ? '🎙'
    : voiceState === 'processing' ? '⏳'
    : voiceState === 'speaking'   ? '🔊'
    : '🎤';

  const statusLabel =
    voiceState === 'listening'  ? 'Listening…'
    : voiceState === 'processing' ? 'Processing…'
    : voiceState === 'speaking'   ? 'Speaking…'
    : 'Click to speak';

  return (
    <div style={s.root} className={className}>
      {/* Header orb + controls */}
      <div style={s.header}>
        <div style={s.title}>Nexus Voice Assistant</div>
        <div style={s.orb(voiceState)} onClick={onToggleListen} id="voice-orb" title={statusLabel}>
          {orbEmoji}
        </div>
        <div style={s.statusText(voiceState)}>{statusLabel}</div>
        <LiveWaveform active={voiceState === 'listening' || voiceState === 'speaking'} color={voiceState === 'speaking' ? '#a6e3a1' : '#7c6af7'} />
        <div style={s.controls}>
          <button id="voice-btn-listen" style={s.ctrlBtn(voiceState === 'listening', '#7c6af7')} onClick={onToggleListen} title="Toggle listening">
            {voiceState === 'listening' ? '⏹' : '🎙'}
          </button>
          <button id="voice-btn-mute" style={s.ctrlBtn(muted, '#f38ba8')} onClick={onToggleMute} title={muted ? 'Unmute' : 'Mute'}>
            {muted ? '🔇' : '🔈'}
          </button>
          <button id="voice-btn-clear" style={s.ctrlBtn(false, '#252535')} onClick={onClearHistory} title="Clear history">
            🗑
          </button>
        </div>
      </div>

      {/* Conversation transcript */}
      <div style={s.transcript}>
        {transcript.length === 0 && !interimText && (
          <div style={{ textAlign: 'center', color: '#585b70', padding: '24px' }}>
            Start speaking to begin a conversation
          </div>
        )}
        {transcript.map((turn, i) => (
          <div key={i} style={s.turn(turn.role)}>
            <div style={s.avatar(turn.role)}>{turn.role === 'user' ? '🧑' : '🤖'}</div>
            <div style={s.bubble(turn.role)}>{turn.text}</div>
          </div>
        ))}
        {interimText && (
          <div style={s.interim}>{interimText}…</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Footer waveform */}
      <div style={s.footer}>
        <span style={{ color: '#585b70', fontSize: '11px' }}>
          {transcript.length} turn{transcript.length !== 1 ? 's' : ''}
        </span>
        <div style={s.waveformWrapper}>
          <LiveWaveform active={voiceState === 'listening'} color="#7c6af7" />
        </div>
        <span style={{ color: voiceState !== 'idle' ? '#a6e3a1' : '#585b70', fontSize: '11px', fontWeight: 600 }}>
          {voiceState !== 'idle' ? '● LIVE' : '○ IDLE'}
        </span>
      </div>
    </div>
  );
};
