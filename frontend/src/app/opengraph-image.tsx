import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Lambda — Nigerian Exam Preparation & CBT Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #0a0a0c 0%, #1e1b4b 55%, #312e81 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: '#4f46e5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '34px',
              fontWeight: 800,
            }}
          >
            λ
          </div>
          <span style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            Lambda Exam OS
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '920px' }}>
          <div style={{ fontSize: '58px', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em' }}>
            Train like the exam is tomorrow.
          </div>
          <div style={{ fontSize: '26px', color: '#cbd5e1', lineHeight: 1.35 }}>
            Timed CBT mocks, 110+ curated questions, Virtual Science Labs, AI Study Tutor & Peer Messaging for JAMB, WAEC, NECO, IJMB & Post-UTME.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '28px', fontSize: '20px', color: '#a5b4fc', fontWeight: 600 }}>
          <span>lambda-wheat.vercel.app</span>
          <span>•</span>
          <span>5 Exam Formats</span>
          <span>•</span>
          <span>Interactive Labs</span>
        </div>
      </div>
    ),
    size
  );
}
