import { ImageResponse } from 'next/og';
import fs from 'fs';
import path from 'path';
import type { OgImageAlign, OgVariant } from '@/lib/og';

export type { OgVariant };

// Colors matching the main site (Plasmic tokens & post background)
const BG_COLOR = '#0c161b';
const MINT = '#00ffa5';
const DARK_TEXT = '#090d10';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

const HEADER_LOGO_PATH = '/plasmic/fiat_novum/images/youtubeChannelLogoV3Png.png';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const OBJECT_POSITION_BY_ALIGN: Record<OgImageAlign, string> = {
  center: 'center center',
  top: 'center top',
  bottom: 'center bottom',
  left: 'left center',
  right: 'right center',
};

let tarsBuffer: Buffer | undefined;

try {
  const fontsDir = path.join(process.cwd(), 'app/api/og/_fonts');
  tarsBuffer = fs.readFileSync(path.join(fontsDir, 'TarsMonoSmooth.ttf'));
} catch (error) {
  console.warn('Could not load custom OG font, falling back to system default:', error);
}

const fontOptions: Array<{ name: string; data: Buffer; style: 'normal' }> = [];
if (tarsBuffer) {
  fontOptions.push({ name: 'TarsMono', data: tarsBuffer, style: 'normal' });
}

const displayFont = tarsBuffer ? 'TarsMono' : 'monospace';

export interface RenderOgImageOptions {
  variant?: OgVariant;
  /** Kept for API compatibility; platforms render og:title natively. */
  title?: string;
  /** Kept for API compatibility; platforms render og:description natively. */
  summary?: string;
  /** Local public path like `/images/projects/cackle/cover.jpg` */
  image?: string;
  align?: string;
  /** Kept for API compatibility. */
  pathLabel?: string;
}

function normalizeObjectPosition(align?: string): string {
  if (!align) return 'center center';
  return OBJECT_POSITION_BY_ALIGN[align as OgImageAlign] ?? 'center center';
}

/**
 * Safely resolve a local image inside `public/` into a base64 data URI.
 * Returns `null` if the path is invalid, escapes `public/`, is missing, or is unsupported.
 */
function loadLocalImageDataUri(publicPath?: string): string | null {
  if (!publicPath || !publicPath.startsWith('/')) return null;

  const publicDir = path.resolve(process.cwd(), 'public');
  const relativePath = publicPath.replace(/^\/+/, '');
  const resolved = path.resolve(publicDir, relativePath);

  // Prevent path traversal outside public/
  if (!resolved.startsWith(publicDir + path.sep)) {
    return null;
  }

  const ext = path.extname(resolved).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) return null;

  try {
    if (!fs.existsSync(resolved)) return null;
    const buffer = fs.readFileSync(resolved);
    return `data:${mime};base64,${buffer.toString('base64')}`;
  } catch {
    return null;
  }
}

const headerLogoDataUri = loadLocalImageDataUri(HEADER_LOGO_PATH);

/**
 * Logo + mint rounded name box matching `PlasmicPageSupportCustomHeader`.
 * The logo image and the mint box share the exact same vertical `height`.
 */
function HeaderBrand({
  height,
  fontSize,
  padX,
  gap,
  radius,
}: {
  height: number;
  fontSize: number;
  padX: number;
  gap: number;
  radius: number;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {headerLogoDataUri ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={headerLogoDataUri}
          alt="Fiat Novum"
          width={height}
          height={height}
          style={{
            width: height,
            height,
            objectFit: 'contain',
          }}
        />
      ) : null}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height,
          backgroundColor: MINT,
          color: DARK_TEXT,
          borderRadius: radius,
          paddingLeft: padX,
          paddingRight: padX,
          marginLeft: headerLogoDataUri ? gap : 0,
          fontFamily: displayFont,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.15,
          textAlign: 'center',
        }}
      >
        <span>FIAT NOVUM</span>
        <span>ENGINEERING</span>
      </div>
    </div>
  );
}

/**
 * Centered brand-only layout used for both `default` and `no-image` cards.
 * Sized large with safe padding for platform cropping (Discord, Slack, X, iMessage, LinkedIn).
 */
function BrandOnlyLayout() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: BG_COLOR,
        padding: 72,
      }}
    >
      <HeaderBrand
        height={200}
        fontSize={50}
        padX={44}
        gap={36}
        radius={22}
      />
    </div>
  );
}

/**
 * Split layout for pages with a cover image: large header brand on the left,
 * framed cover image on the right. No duplicated title or summary text.
 */
function ImageLayout({
  imageDataUri,
  align,
}: {
  imageDataUri: string;
  align?: string;
}) {
  const objectPosition = normalizeObjectPosition(align);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: BG_COLOR,
        padding: 48,
      }}
    >
      {/* Left side: centered header brand */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 520,
          paddingRight: 28,
        }}
      >
        <HeaderBrand
          height={120}
          fontSize={30}
          padX={24}
          gap={20}
          radius={14}
        />
      </div>

      {/* Right side: cover image */}
      <div
        style={{
          display: 'flex',
          width: 556,
          height: 534,
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageDataUri}
          alt=""
          width={556}
          height={534}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition,
          }}
        />
      </div>
    </div>
  );
}

/**
 * Render a minimal 1200x630 Open Graph card:
 * - `default` / `no-image`: Large centered logo + mint name box on plain `#0c161b`
 * - `image`: Logo + mint name box on the left, framed cover image on the right
 */
export function renderOgImage({
  variant,
  image,
  align,
}: RenderOgImageOptions) {
  const imageDataUri = loadLocalImageDataUri(image);

  const useImageLayout =
    variant !== 'default' && variant !== 'no-image' && Boolean(imageDataUri);

  const element = useImageLayout && imageDataUri ? (
    <ImageLayout imageDataUri={imageDataUri} align={align} />
  ) : (
    <BrandOnlyLayout />
  );

  return new ImageResponse(element, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: fontOptions,
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
