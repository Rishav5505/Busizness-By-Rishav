'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="top" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center' }}><div className="wrap"><h1>Something stopped working</h1><p className="lead" style={{ marginBottom: 28 }}>The page could not load. Try once more.</p><button className="btn white" onClick={reset}>Try again</button></div></section>;
}
