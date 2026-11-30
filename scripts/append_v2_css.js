const fs = require('fs');

const cssToAppend = `

/* ==========================================================================
   V2.0 APPROVED HOMEPAGE ENHANCEMENTS
   ========================================================================== */

/* Universal Section Heading */
.section-heading-wrap {
  text-align: center;
  margin-bottom: 24px;
}

.section-title-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.title-dash {
  display: inline-block;
  width: 32px;
  height: 2px;
  background-color: var(--color-primary-orange, #FF7900);
}

.section-main-title {
  font-size: 1.6rem;
  font-weight: 800;
  color: #08152D;
  letter-spacing: -0.3px;
  margin: 0;
}

.section-subtitle {
  font-size: 0.92rem;
  color: #64748B;
  margin-top: 6px;
  margin-bottom: 0;
}

/* 1. Shop by Category (8 Cards Single Row on Desktop) */
.categories-section {
  padding: 30px 0 34px;
  background-color: #FFFFFF;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 14px;
}

.category-card {
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  box-shadow: 0 2px 6px rgba(0,0,0,0.03);
}

.category-card:hover {
  transform: translateY(-3px);
  border-color: #FF7900;
  box-shadow: 0 6px 14px rgba(255,121,0,0.12);
}

.category-img-wrap {
  width: 100%;
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.category-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.category-name {
  font-size: 0.82rem;
  font-weight: 700;
  color: #08152D;
  line-height: 1.25;
}

/* 2. Featured Products Carousel */
.featured-products-section {
  padding: 36px 0 40px;
  background-color: #F8FAFC;
}

.featured-carousel-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.featured-scroll-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background-color: #1E293B;
  color: #FFFFFF;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  box-shadow: 0 3px 8px rgba(0,0,0,0.25);
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.featured-scroll-btn:hover {
  background-color: #FF7900;
  transform: translateY(-50%) scale(1.08);
}

.featured-scroll-btn.prev {
  left: -18px;
}

.featured-scroll-btn.next {
  right: -18px;
}

.featured-scroll-btn svg {
  width: 18px;
  height: 18px;
  stroke: #FFFFFF;
  stroke-width: 2.5;
  fill: none;
}

.featured-carousel-track {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
  padding: 6px 2px 14px;
  width: 100%;
}

.featured-carousel-track::-webkit-scrollbar {
  display: none;
}

.featured-product-card {
  flex: 0 0 calc((100% - 80px) / 6);
  min-width: 185px;
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.featured-product-card:hover {
  transform: translateY(-3px);
  border-color: #CBD5E1;
  box-shadow: 0 6px 16px rgba(0,0,0,0.08);
}

.featured-card-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: #FF7900;
  color: #FFFFFF;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 12px;
  z-index: 2;
  letter-spacing: 0.2px;
}

.featured-card-img-wrap {
  width: 100%;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 12px;
  margin-bottom: 10px;
  text-decoration: none;
}

.featured-card-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transition: transform 0.2s ease;
}

.featured-card-img-wrap:hover .featured-card-img {
  transform: scale(1.05);
}

.featured-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.featured-card-title {
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.3;
  margin: 0 0 8px;
  height: 34px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.featured-card-title a {
  color: #08152D;
  text-decoration: none;
}

.featured-card-title a:hover {
  color: #FF7900;
}

.featured-card-price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.featured-card-price {
  font-size: 0.95rem;
  font-weight: 800;
  color: #08152D;
}

.featured-card-unit {
  font-size: 0.75rem;
  font-weight: 500;
  color: #64748B;
}

.featured-card-indicative {
  background-color: #FEF3C7;
  color: #92400E;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  letter-spacing: 0.2px;
}

.featured-card-qty-row {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  margin-bottom: 10px;
  overflow: hidden;
}

.qty-btn {
  background-color: #F8FAFC;
  border: none;
  width: 32px;
  height: 28px;
  font-size: 1rem;
  font-weight: 700;
  color: #334155;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease;
}

.qty-btn:hover {
  background-color: #E2E8F0;
  color: #08152D;
}

.qty-input {
  width: 44px;
  height: 28px;
  border: none;
  border-left: 1px solid #E2E8F0;
  border-right: 1px solid #E2E8F0;
  text-align: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: #08152D;
  outline: none;
  -moz-appearance: textfield;
}

.qty-input::-webkit-outer-spin-button,
.qty-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.featured-add-cart-btn {
  width: 100%;
  background-color: #03132C;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 0.8rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.featured-add-cart-btn:hover {
  background-color: #FF7900;
}

.featured-add-cart-btn svg {
  width: 14px;
  height: 14px;
  stroke: #FFFFFF;
  stroke-width: 2.2;
  fill: none;
}

/* 3. Dual Promotional Banners */
.promo-banners-section {
  padding: 30px 0;
  background-color: #FFFFFF;
}

.promo-grid-v2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.promo-banner-card {
  display: block;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(0,0,0,0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.promo-banner-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.12);
}

.promo-banner-full-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

/* 4. Why Choose Sahu Traders (4 Horizontal Benefit Cards) */
.why-choose-section-v2 {
  padding: 34px 0 38px;
  background-color: #F8FAFC;
}

.why-choose-grid-v2 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}

.why-card-v2 {
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 10px;
  padding: 18px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.03);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.why-card-v2:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 14px rgba(0,0,0,0.06);
}

.why-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: rgba(255, 121, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.why-icon-wrap svg {
  width: 22px;
  height: 22px;
  fill: #FF7900;
  stroke: #FF7900;
}

.why-content {
  flex: 1;
}

.why-title {
  font-size: 0.96rem;
  font-weight: 800;
  color: #08152D;
  margin: 0 0 2px;
}

.why-subtitle {
  font-size: 0.78rem;
  color: #64748B;
  margin: 0;
}

/* 5. Explore Our Showroom Strip (6 Thumbnails + View All Card) */
.showroom-strip-section {
  padding: 36px 0 40px;
  background-color: #FFFFFF;
}

.showroom-strip-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 14px;
}

.showroom-strip-card {
  display: block;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #E5E7EB;
  background: #FFFFFF;
  box-shadow: 0 2px 6px rgba(0,0,0,0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  aspect-ratio: 4 / 3;
}

.showroom-strip-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 14px rgba(0,0,0,0.1);
}

.showroom-strip-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.showroom-strip-card:hover .showroom-strip-img {
  transform: scale(1.06);
}

.showroom-view-all-card {
  background-color: #FFF8F1;
  border: 1px dashed #FF9900;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}

.showroom-view-all-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 8px;
}

.showroom-view-all-inner svg {
  width: 28px;
  height: 28px;
  fill: #FF7900;
  margin-bottom: 6px;
}

.view-all-title {
  font-size: 0.8rem;
  font-weight: 800;
  color: #08152D;
  line-height: 1.25;
}

.view-all-arrow {
  color: #FF7900;
  font-size: 1.1rem;
  font-weight: 900;
  margin-top: 2px;
}

/* 6. Our Featured Brands Section */
.featured-brands-section {
  padding: 24px 0 38px;
  background-color: #F8FAFC;
}

.brands-strip-card {
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
}

.brands-strip-inner {
  display: flex;
  align-items: center;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 24px;
  padding: 20px 24px;
}

.brand-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.brand-item:hover {
  transform: scale(1.06);
  opacity: 0.95;
}

.brand-logo-img {
  height: 38px;
  width: auto;
  object-fit: contain;
}

/* 7. Bottom Business Location Section (3 Columns) */
.showroom-visit-section-v2 {
  padding: 38px 0 46px;
  background-color: #FFFFFF;
  border-top: 1px solid #E5E7EB;
}

.location-three-col-grid {
  display: grid;
  grid-template-columns: 1.05fr 1.35fr 1fr;
  gap: 20px;
  align-items: stretch;
}

.location-col-card {
  background: #FFFFFF;
  border: 1px solid #E5E7EB;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.location-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.location-pin-icon {
  width: 18px;
  height: 18px;
  fill: #FF7900;
}

.location-card-tag {
  font-size: 0.8rem;
  font-weight: 700;
  color: #FF7900;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.location-brand-name {
  font-size: 1.4rem;
  font-weight: 900;
  color: #FF7900;
  margin: 0 0 16px;
}

.location-details-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.location-detail-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.86rem;
  color: #334155;
  line-height: 1.4;
}

.location-detail-item svg {
  width: 16px;
  height: 16px;
  fill: #64748B;
  flex-shrink: 0;
  margin-top: 2px;
}

.location-detail-item a {
  color: #03132C;
  font-weight: 700;
  text-decoration: none;
}

.location-map-col {
  padding: 0;
  overflow: hidden;
}

.map-iframe-container {
  width: 100%;
  height: 100%;
  min-height: 260px;
}

.map-iframe-container iframe {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}

.location-rating-col {
  justify-content: space-between;
}

.google-rating-box {
  margin-bottom: 16px;
}

.google-logo-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.google-text-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #1E293B;
}

.google-business-title {
  font-size: 1.15rem;
  font-weight: 800;
  color: #08152D;
  margin-bottom: 6px;
}

.google-stars-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.google-numeric-score {
  font-size: 1.1rem;
  font-weight: 800;
  color: #08152D;
}

.google-stars-icons {
  color: #F59E0B;
  font-size: 1.1rem;
  letter-spacing: 2px;
}

.google-reviews-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #FF7900;
  font-size: 0.82rem;
  font-weight: 700;
  text-decoration: none;
  margin-left: auto;
}

.google-reviews-link svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
}

.location-action-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.loc-btn {
  width: 100%;
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 0.88rem;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  display: block;
  transition: opacity 0.2s ease, transform 0.15s ease;
}

.loc-btn:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

.loc-btn-orange {
  background-color: #FF7900;
  color: #FFFFFF;
}

.loc-btn-green {
  background-color: #00A651;
  color: #FFFFFF;
}

.loc-btn-navy {
  background-color: #03132C;
  color: #FFFFFF;
}

/* 8. Premium 5-Column Dark Navy Footer */
.main-footer-v2 {
  background-color: #020D20;
  color: #94A3B8;
  padding: 50px 0 0;
  border-top: 1px solid rgba(255,255,255,0.06);
}

.footer-columns-grid {
  display: grid;
  grid-template-columns: 2.2fr 1.2fr 1.4fr 1.8fr 1.4fr;
  gap: 32px;
  margin-bottom: 40px;
}

.footer-brand-logo {
  display: inline-block;
  margin-bottom: 14px;
}

.footer-intro-text {
  font-size: 0.84rem;
  line-height: 1.5;
  color: #94A3B8;
  margin-bottom: 18px;
  max-width: 320px;
}

.footer-social-row {
  display: flex;
  gap: 10px;
}

.social-icon-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: rgba(255,255,255,0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFFFFF;
  text-decoration: none;
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.social-icon-circle:hover {
  background-color: #FF7900;
  transform: translateY(-2px);
}

.social-icon-circle svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
}

.footer-col-title {
  font-size: 0.96rem;
  font-weight: 800;
  color: #FFFFFF;
  margin: 0 0 16px;
  position: relative;
  letter-spacing: 0.2px;
}

.footer-links-list,
.footer-contact-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer-links-list a {
  color: #94A3B8;
  text-decoration: none;
  font-size: 0.85rem;
  transition: color 0.15s ease, transform 0.15s ease;
  display: inline-block;
}

.footer-links-list a:hover {
  color: #FF7900;
  transform: translateX(3px);
}

.footer-contact-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.84rem;
  color: #94A3B8;
  line-height: 1.4;
}

.footer-contact-list svg {
  width: 15px;
  height: 15px;
  fill: #FF7900;
  flex-shrink: 0;
  margin-top: 2px;
}

.footer-contact-list a {
  color: #FFFFFF;
  font-weight: 700;
  text-decoration: none;
}

.footer-contact-list a:hover {
  color: #FF7900;
}

.footer-col-delivery {
  display: flex;
  align-items: center;
}

.footer-delivery-card {
  background-color: rgba(255, 121, 0, 0.08);
  border: 1px dashed rgba(255, 121, 0, 0.4);
  border-radius: 12px;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: 100%;
}

.footer-truck-icon {
  width: 44px;
  height: 44px;
  fill: #FF7900;
  margin-bottom: 12px;
}

.footer-delivery-title {
  font-size: 1rem;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1.3;
}

.footer-bottom-bar {
  border-top: 1px solid rgba(255,255,255,0.08);
  padding: 18px 0;
}

.footer-bottom-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
  color: #64748B;
}

.copyright-text {
  margin: 0;
}

.footer-legal-links {
  display: flex;
  align-items: center;
  gap: 10px;
}

.footer-legal-links a {
  color: #64748B;
  text-decoration: none;
  transition: color 0.15s ease;
}

.footer-legal-links a:hover {
  color: #FF7900;
}

.legal-sep {
  color: #475569;
}

/* Responsive adjustments for V2 layout */
@media (max-width: 1200px) {
  .categories-grid {
    grid-template-columns: repeat(4, 1fr);
  }
  .featured-product-card {
    flex: 0 0 calc((100% - 48px) / 4);
  }
  .showroom-strip-grid {
    grid-template-columns: repeat(4, 1fr);
  }
  .footer-columns-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .location-three-col-grid {
    grid-template-columns: 1fr;
  }
  .why-choose-grid-v2 {
    grid-template-columns: repeat(2, 1fr);
  }
  .promo-grid-v2 {
    grid-template-columns: 1fr;
  }
  .featured-product-card {
    flex: 0 0 calc((100% - 32px) / 3);
  }
  .showroom-strip-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .footer-columns-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 600px) {
  .categories-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .category-card {
    padding: 10px 6px;
  }
  .category-name {
    font-size: 0.74rem;
  }
  .featured-product-card {
    flex: 0 0 calc((100% - 16px) / 2);
    min-width: 145px;
  }
  .why-choose-grid-v2 {
    grid-template-columns: 1fr;
  }
  .showroom-strip-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .footer-columns-grid {
    grid-template-columns: 1fr;
  }
  .footer-bottom-inner {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
}
`;

fs.appendFileSync('css/style.css', cssToAppend);
console.log('Appended V2 styles to css/style.css');
