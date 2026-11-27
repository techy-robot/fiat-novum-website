import { ImageResponse } from 'next/og';
import fs from 'fs';
import path from 'path';

const MINT_GREEN = '#00FFA5';
const BRAND_SOFT = '#45ABB7';
const DEEP_BLACK = '#000000';

let cachedFonts:
  | { tarsBuffer?: Buffer; nunitoBuffer?: Buffer }
  | null = null;

function loadOgFonts() {
  if (cachedFonts) return cachedFonts;

  let tarsBuffer: Buffer | undefined;
  let nunitoBuffer: Buffer | undefined;
  try {
    const fontsDir = path.join(process.cwd(), 'app/api/og/_fonts');
    tarsBuffer = fs.readFileSync(path.join(fontsDir, 'TarsMonoSmooth.ttf'));
    nunitoBuffer = fs.readFileSync(path.join(fontsDir, 'Nunito-Regular.ttf'));
  } catch (error) {
    console.warn('Could not load custom OG fonts, falling back to system defaults:', error);
  }

  cachedFonts = { tarsBuffer, nunitoBuffer };
  return cachedFonts;
}

export interface RenderOgImageOptions {
  title: string;
  summary: string;
  routeLabel: string;
}

/** Render a 1200x630 Open Graph card using Satori/ImageResponse. */
export function renderOgImage({ title, summary, routeLabel }: RenderOgImageOptions) {
  const { tarsBuffer, nunitoBuffer } = loadOgFonts();

  const fontOptions = [];
  if (tarsBuffer) {
    fontOptions.push({ name: 'TarsMono', data: tarsBuffer, style: 'normal' as const });
  }
  if (nunitoBuffer) {
    fontOptions.push({ name: 'Nunito', data: nunitoBuffer, style: 'normal' as const });
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: DEEP_BLACK,
          color: '#ffffff',
        }}
      >
        {/* Top Navbar Simulation Block */}
        <div
          style={{
            display: 'flex',
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '40px 60px',
            backgroundColor: DEEP_BLACK,
          }}
        >
          {/* Mint Logo Box using TarsMono */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              border: `3px solid ${MINT_GREEN}`,
              padding: '6px 16px',
              borderRadius: '6px',
              fontFamily: tarsBuffer ? 'TarsMono' : 'monospace',
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 900, color: MINT_GREEN, letterSpacing: '0.05em', lineHeight: 1.1 }}>
              FIAT NOVUM
            </span>
            <span style={{ fontSize: 18, fontWeight: 900, color: MINT_GREEN, letterSpacing: '0.05em', lineHeight: 1.1 }}>
              ENGINEERING
            </span>
          </div>

          <span style={{ fontSize: 20, color: MINT_GREEN, opacity: 0.8, fontFamily: tarsBuffer ? 'TarsMono' : 'monospace' }}>
            {routeLabel}
          </span>
        </div>

        {/* Dynamic Big Title */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: DEEP_BLACK,
            paddingBottom: '30px',
            paddingLeft: '60px',
            paddingRight: '60px',
          }}
        >
          <h1
            style={{
              fontSize: 56,
              fontWeight: 'bold',
              color: MINT_GREEN,
              margin: 0,
              textAlign: 'center',
              letterSpacing: '0.02em',
              lineHeight: 1.2,
              fontFamily: tarsBuffer ? 'TarsMono' : 'monospace',
              textTransform: 'uppercase',
            }}
          >
            {title}
          </h1>
        </div>

        {/* Bottom Horizon: Gradient & Nunito Paragraph Container */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: `linear-gradient(to bottom, ${DEEP_BLACK} 0%, ${MINT_GREEN} 65%, ${BRAND_SOFT} 100%)`,
            padding: '0 80px',
          }}
        >
          <p
            style={{
              fontSize: 32,
              color: DEEP_BLACK,
              textAlign: 'center',
              lineHeight: 1.4,
              margin: 0,
              fontWeight: '500',
              fontFamily: nunitoBuffer ? 'Nunito' : 'sans-serif',
              width: '1000px',
            }}
          >
            {summary}
          </p>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: fontOptions,
    }
  );
}

