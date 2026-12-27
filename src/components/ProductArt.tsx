import type { Product } from '../data/catalog.ts';

const COLD_IDS = new Set(['zobo-latte', 'chapman-cold-brew', 'hibiscus-tonic', 'ginger-kunu']);

export function ProductArt({ product }: { product: Product }) {
  return (
    <div className="product-art" style={{ background: product.accent }} aria-hidden="true">
      <svg viewBox="0 0 160 96" className="product-art-svg">
        {COLD_IDS.has(product.id) ? <ColdGlass accent={product.accent} /> : null}
        {!COLD_IDS.has(product.id) && product.category === 'coffee' ? <HotCup /> : null}
        {product.category === 'pastry' ? <PastryMark id={product.id} accent={product.accent} /> : null}
      </svg>
    </div>
  );
}

function HotCup() {
  return (
    <>
      <ellipse cx="78" cy="70" rx="34" ry="8" fill="rgba(255,250,243,0.18)" />
      <path d="M52 34h46c0 22-8 34-23 34S52 56 52 34Z" fill="#fffaf3" />
      <path d="M98 40h12c6 0 10 5 10 11s-4 11-10 11h-8" fill="none" stroke="#fffaf3" strokeWidth="5" />
      <path d="M64 22c4 6 4 10 0 16M78 20c4 6 4 11 0 17M92 22c4 6 4 10 0 16" fill="none" stroke="#fffaf3" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function ColdGlass({ accent }: { accent: string }) {
  return (
    <>
      <path d="M58 22h44l-6 54H64L58 22Z" fill="#fffaf3" />
      <path d="M62 40h36" stroke={accent} strokeWidth="6" />
      <circle cx="74" cy="54" r="5" fill={accent} />
      <circle cx="88" cy="60" r="4" fill={accent} />
    </>
  );
}

function PastryMark({ id, accent }: { id: string; accent: string }) {
  if (id === 'warm-puff-puff') {
    return (
      <>
        <circle cx="58" cy="52" r="14" fill="#fffaf3" />
        <circle cx="82" cy="46" r="16" fill="#fffaf3" />
        <circle cx="104" cy="56" r="13" fill="#fffaf3" />
      </>
    );
  }
  if (id === 'coconut-chin-chin') {
    return (
      <>
        <rect x="48" y="38" width="18" height="18" rx="3" fill="#fffaf3" transform="rotate(-12 57 47)" />
        <rect x="72" y="32" width="18" height="18" rx="3" fill="#fffaf3" transform="rotate(8 81 41)" />
        <rect x="96" y="42" width="18" height="18" rx="3" fill="#fffaf3" transform="rotate(-6 105 51)" />
      </>
    );
  }
  if (id === 'agege-toast') {
    return (
      <>
        <path d="M50 62V40c0-12 12-18 30-18s30 6 30 18v22H50Z" fill="#fffaf3" />
        <path d="M58 48h44" stroke={accent} strokeWidth="4" />
      </>
    );
  }
  if (id === 'suya-croissant') {
    return <path d="M46 62c8-28 28-36 40-28 8-16 30-12 34 8-18 8-28 4-36-2-8 12-24 20-38 22Z" fill="#fffaf3" />;
  }
  if (id === 'almond-cookie') {
    return (
      <>
        <circle cx="80" cy="50" r="24" fill="#fffaf3" />
        <circle cx="72" cy="44" r="3" fill={accent} />
        <circle cx="88" cy="52" r="3" fill={accent} />
        <circle cx="78" cy="58" r="2.5" fill={accent} />
      </>
    );
  }
  if (id === 'coconut-loaf') {
    return (
      <>
        <rect x="42" y="34" width="76" height="34" rx="6" fill="#fffaf3" />
        <path d="M52 46h56M52 56h56" stroke={accent} strokeWidth="3" />
      </>
    );
  }
  if (id === 'banana-bread') {
    return (
      <>
        <path d="M44 58c4-22 18-30 36-30s32 8 36 30H44Z" fill="#fffaf3" />
        <path d="M70 34c8 4 12 4 20 0" fill="none" stroke={accent} strokeWidth="3" />
      </>
    );
  }
  if (id === 'plantain-tart') {
    return (
      <>
        <ellipse cx="80" cy="60" rx="34" ry="12" fill="#fffaf3" />
        <path d="M52 56c6-16 50-16 56 0" fill="none" stroke="#fffaf3" strokeWidth="10" />
        <path d="M64 48c8 6 24 6 32 0" fill="none" stroke={accent} strokeWidth="4" />
      </>
    );
  }
  return (
    <>
      <ellipse cx="80" cy="64" rx="38" ry="10" fill="rgba(255,250,243,0.2)" />
      <path d="M44 58c10-24 62-24 72 0-12 10-60 10-72 0Z" fill="#fffaf3" />
      <path d="M58 50c8-6 36-6 44 0" fill="none" stroke={accent} strokeWidth="4" />
    </>
  );
}
