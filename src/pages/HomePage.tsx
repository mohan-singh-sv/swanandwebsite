import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { HomeSection } from '../api/types';
import { ProductCard } from '../components/ProductCard';
import { publicAsset } from '../config';
import { useShop } from '../store/shop';

function sectionImage(section: HomeSection) {
  return (
    section.imageUrl ||
    section.products.find((item) => item.imageUrl)?.imageUrl ||
    section.categories.find((item) => item.imageUrl)?.imageUrl ||
    publicAsset('logo.png')
  );
}

function BannerLink({ banner, children, className }: { banner: { linkUrl?: string }; children: ReactNode; className?: string }) {
  const rawTarget = banner.linkUrl?.trim();
  if (!rawTarget) return <>{children}</>;
  if (/^https?:\/\//i.test(rawTarget)) {
    return <a className={className} href={rawTarget}>{children}</a>;
  }
  const target = rawTarget.startsWith('/') ? rawTarget : `/${rawTarget}`;
  return <Link className={className} to={target}>{children}</Link>;
}

export function HomePage() {
  const banners = useShop((s) => s.banners);
  const sections = useShop((s) => s.sections);
  const collections = useShop((s) => s.collections);
  const top = banners[0];
  const rest = banners.slice(1);
  const featured = sections.find((section) => section.products.length)?.products.slice(0, 8) || [];

  return (
    <main className="page">
      <div className="page-head">
        <p className="eyebrow">Neighbourhood grocery</p>
        <h1>Fresh staples, delivered from Swanand</h1>
        <p className="muted">Atta, ghee, snacks, and daily essentials from your store.</p>
      </div>
      <div className="top-banner">
        {top ? (
          <BannerLink banner={top} className="banner-link">
            {top.imageUrl ? (
              <img src={top.imageUrl} alt={top.title || 'Swanand'} />
            ) : (
              <div className="banner-card">
                <h2>{top.title || 'Swanand Online'}</h2>
                <p>{top.description || 'Fresh grocery, delivered from your neighbourhood store.'}</p>
              </div>
            )}
            {top.title && top.imageUrl ? <p className="banner-caption">{top.title}</p> : null}
          </BannerLink>
        ) : (
          <div className="banner-card">
            <h2>Swanand Online</h2>
            <p>Fresh grocery, delivered from your neighbourhood store.</p>
          </div>
        )}
      </div>

      {rest.length ? (
        <div className="banner-strip">
          {rest.map((banner) => (
            <div key={banner.id} className="banner-strip-item">
              <BannerLink banner={banner} className="banner-link">
                {banner.imageUrl ? <img src={banner.imageUrl} alt={banner.title} /> : <strong>{banner.title}</strong>}
              </BannerLink>
            </div>
          ))}
        </div>
      ) : null}

      {collections.length ? (
        <>
          <div className="section-title">
            <h2>Shop by aisle</h2>
            <Link to="/collection/all">View all</Link>
          </div>
          <div className="cats" style={{ marginBottom: 8 }}>
            {collections.map((item) => (
              <Link key={item.id || item.handle} className="cat" to={`/collection/${item.handle}`}>
                {item.imageUrl ? <img src={item.imageUrl} alt="" /> : null}
                {item.title}
              </Link>
            ))}
          </div>
        </>
      ) : null}

      <div className="section-title">
        <h2>Shop by section</h2>
      </div>
      <div className="section-grid">
        {sections.map((section) => (
          <Link key={section.id} className="section-card" to={`/section/${encodeURIComponent(section.id)}`}>
            <img src={sectionImage(section)} alt="" />
            <div>
              <h3>{section.title}</h3>
              <p className="muted">{section.description || 'View products'}</p>
            </div>
          </Link>
        ))}
      </div>
      {!sections.length ? <p className="notice">Loading sections…</p> : null}

      {featured.length ? (
        <>
          <div className="section-title">
            <h2>Popular right now</h2>
          </div>
          <div className="grid">
            {featured.map((product) => (
              <ProductCard key={product.id || product.slug} product={product} />
            ))}
          </div>
        </>
      ) : null}
    </main>
  );
}
