import { ImageResponse } from 'next/og';

export const alt = 'Sabhijude — Free Women & Personal Safety App India | 1-Tap SOS & Live GPS';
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
          padding: '60px 72px',
          background: 'linear-gradient(135deg, #0b1630 0%, #133e9e 58%, #1d5bd8 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 22px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.14)',
              border: '1px solid rgba(255,255,255,0.22)',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 0.4,
            }}
          >
            PERSONAL &amp; COMMUNITY SAFETY · INDIA
          </div>
          <div style={{ display: 'flex', fontSize: 34, fontWeight: 800, letterSpacing: -0.5 }}>
            Sabhijude
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -1.5,
            }}
          >
            Feel safe, wherever you go.
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              lineHeight: 1.35,
              color: 'rgba(255,255,255,0.86)',
              maxWidth: 960,
            }}
          >
            Free 1-tap Emergency SOS with live GPS sharing, discreet fake calls, verified safety alerts &amp; direct blood requests.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 14 }}>
            {['1-Tap SOS', 'Live GPS', 'Fake Call', 'Helplines 112 · 1091'].map((tag) => (
              <div
                key={tag}
                style={{
                  display: 'flex',
                  padding: '10px 20px',
                  borderRadius: 999,
                  background: tag === '1-Tap SOS' ? '#e11d48' : 'rgba(255,255,255,0.14)',
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 22, color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>
            sabhijude.veltria.in
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
