import Link from 'next/link';
export default function NotFound() {
  return <section className="top" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center' }}><div className="wrap"><h1>This shutter is closed</h1><p className="lead" style={{ marginBottom: 28 }}>The page has moved or never existed.</p><Link className="btn white" href="/">Go to the home page</Link></div></section>;
}
