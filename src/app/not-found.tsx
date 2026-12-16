import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1 className="page-header__title">This page could not be found.</h1>
        <p className="page-header__lede">It may have moved, or the address may be incorrect.</p>
        <div className="cta__actions">
          <Link href="/" className="btn">Return home</Link>
          <Link href="/contact" className="arrow-link">Contact the firm <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
