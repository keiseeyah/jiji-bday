'use client';

import React, { useEffect } from 'react';

interface WinModalProps {
  time: string;
  onPlayAgain: () => void;
}

export default function WinModal({ time, onPlayAgain }: WinModalProps) {
  useEffect(() => {
    // Dynamically import confetti to avoid SSR issues
    import('canvas-confetti').then(({ default: confetti }) => {
      const duration = 4000;
      const end = Date.now() + duration;

      const colors = ['#7dd3fc', '#ffffff', '#60a5fa', '#38bdf8', '#fef08a'];

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors,
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };

      frame();
    });
  }, []);

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-video-container" style={{ marginBottom: '20px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.5)', background: '#000' }}>
          <video src="/birthday.mp4" autoPlay loop playsInline controls style={{ width: '100%', height: 'auto', display: 'block' }} />
        </div>
        <div className="modal-time">
          <span className="modal-time-label">Your time</span>
          <span className="modal-time-value">{time}</span>
        </div>
        <button className="modal-btn" onClick={onPlayAgain}>
          Retry
        </button>
      </div>
    </div>
  );
}
