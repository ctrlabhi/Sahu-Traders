const fs = require('fs');
const path = require('path');

const footerHtml = `  <!-- ========================================================================
       PREMIUM 5-COLUMN DARK NAVY FOOTER
       ======================================================================== -->
  <footer class="main-footer-v2" aria-label="Main footer">
    <div class="site-container">
      <div class="footer-columns-grid">
        <!-- Col 1: Brand & Intro -->
        <div class="footer-col footer-col-brand">
          <a href="index.html" class="footer-brand-logo" aria-label="Sahu Traders Home">
            <img src="assets/images/branding/logo.svg" alt="Sahu Traders" width="200" height="42">
          </a>
          <p class="footer-intro-text">
            Your trusted partner for Tiles, Cement, Sand, Bricks, Steel, Plumbing, Electrical and more in Kothia, Samastipur (Bihar).
          </p>
          <div class="footer-social-row">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" class="social-icon-circle">
              <svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="https://wa.me/919430047804" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" class="social-icon-circle">
              <svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/></svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="social-icon-circle">
              <svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" class="social-icon-circle">
              <svg viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" class="social-icon-circle">
              <svg viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>
            </a>
          </div>
        </div>

        <!-- Col 2: Quick Links -->
        <div class="footer-col">
          <h4 class="footer-col-title">Quick Links</h4>
          <ul class="footer-links-list">
            <li><a href="index.html">Home</a></li>
            <li><a href="products.html">All Products</a></li>
            <li><a href="bulk-enquiry.html">Bulk Enquiry</a></li>
            <li><a href="about.html">About Us</a></li>
            <li><a href="contact.html">Contact Us</a></li>
          </ul>
        </div>

        <!-- Col 3: Our Products -->
        <div class="footer-col">
          <h4 class="footer-col-title">Our Products</h4>
          <ul class="footer-links-list">
            <li><a href="products.html?category=tiles">Tiles &amp; Wall Tiles</a></li>
            <li><a href="products.html?category=cement">Cement</a></li>
            <li><a href="products.html?category=sand">Sand &amp; Aggregate</a></li>
            <li><a href="products.html?category=bricks">Bricks &amp; Blocks</a></li>
            <li><a href="products.html?category=steel">Steel &amp; TMT</a></li>
            <li><a href="products.html?category=plumbing">Plumbing &amp; Sanitary</a></li>
            <li><a href="products.html?category=electrical">Electrical Items</a></li>
          </ul>
        </div>

        <!-- Col 4: Contact Info -->
        <div class="footer-col">
          <h4 class="footer-col-title">Contact Info</h4>
          <ul class="footer-contact-list">
            <li>
              <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>
              <span>Kothia, Samastipur, Bihar &ndash; 848122</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
              <a href="tel:+919430047804">+91 94300 47804</a>
            </li>
            <li>
              <svg viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              <a href="mailto:info@sahutraders.com">info@sahutraders.com</a>
            </li>
            <li>
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>Mon &ndash; Sun: 8:00 AM &ndash; 10:00 PM</span>
            </li>
          </ul>
        </div>

        <!-- Col 5: Delivery Card -->
        <div class="footer-col footer-col-delivery">
          <div class="footer-delivery-card">
            <svg class="footer-truck-icon" viewBox="0 0 24 24">
              <path d="M20 8h-3V4H1v13h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
            </svg>
            <span class="footer-delivery-title">Delivery<br>Across Bihar</span>
          </div>
        </div>
      </div>

      <div class="footer-bottom-bar">
        <div class="footer-bottom-inner">
          <p class="copyright-text">&copy; 2026 Sahu Traders. All Rights Reserved.</p>
          <div class="footer-legal-links">
            <a href="contact.html">Privacy Policy</a>
            <span class="legal-sep">&bull;</span>
            <a href="contact.html">Terms &amp; Conditions</a>
            <span class="legal-sep">&bull;</span>
            <a href="sitemap.xml">Sitemap</a>
          </div>
        </div>
      </div>
    </div>
  </footer>`;

// 1. Update pages with footer
const pages = [
  'products.html',
  'product-details.html',
  'cart.html',
  'enquiry.html',
  'bulk-enquiry.html',
  'contact.html'
];

pages.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  // Replace <footer class="bottom-contact-bar">...</footer> with footerHtml
  const footerRegex = /<footer class="bottom-contact-bar"[^>]*>[\s\S]*?<\/footer>/;
  if (footerRegex.test(content)) {
    content = content.replace(footerRegex, footerHtml);
    fs.writeFileSync(file, content);
    console.log('Updated footer in', file);
  } else {
    console.log('No bottom-contact-bar found in', file);
  }
});

// 2. Reconstruct about.html
const aboutHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>About Us | Sahu Traders - Building Materials &amp; Tiles, Samastipur</title>
  <meta name="description" content="Learn about Sahu Traders, owned by Rahul Kumar, located in Kothia, Samastipur, supplying tiles and construction materials across Bihar.">
  <link rel="icon" type="image/svg+xml" href="favicon.svg">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
  <link rel="stylesheet" href="css/showroom.css">
  <style>
    .about-card {
      background: var(--color-white);
      border-radius: var(--radius-md);
      padding: 36px;
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--color-border);
      margin-bottom: 30px;
    }
    .about-intro-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 32px;
      align-items: center;
    }
    .business-profile-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
    }
    .business-profile-table td {
      padding: 10px 14px;
      border-bottom: 1px solid var(--color-border-light);
      font-size: 0.92rem;
    }
    .business-profile-table td:first-child {
      font-weight: 700;
      color: var(--color-primary-navy);
      width: 35%;
      background: #F8FAFC;
    }
    .about-hero-banner {
      background: linear-gradient(135deg, #020C1F 0%, #051633 100%);
      color: #FFFFFF;
      padding: 48px 0;
      margin-bottom: 36px;
    }
    .about-hero-title {
      font-size: 2.2rem;
      font-weight: 900;
      margin: 0 0 10px;
    }
    .about-hero-title span {
      color: #FF7900;
    }
    .about-hero-subtitle {
      font-size: 1.05rem;
      color: #D6E2F0;
      margin: 0;
    }
    @media (max-width: 768px) {
      .about-intro-grid {
        grid-template-columns: 1fr;
      }
      .about-card {
        padding: 20px;
      }
    }
  </style>
</head>
<body>

  <!-- Top Bar -->
  <header class="top-bar">
    <div class="site-container top-bar-inner">
      <div class="top-info-group">
        <a href="https://maps.app.goo.gl/UK6SfYcs5dU8xfAy8" data-business-map target="_blank" rel="noopener noreferrer" class="top-info-item top-location-item" aria-label="Open Sahu Traders location in Google Maps">
          <svg class="info-icon" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>
          <span class="location-full">Kothia, Samastipur, Bihar - 848122</span>
          <span class="location-short">Kothia, Samastipur</span>
        </a>
        <span class="v-separator"></span>
        <div class="top-info-item top-date-item">
          <svg class="info-icon" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>
          <span class="live-date-text" id="liveDateText">Monday, 30 Nov 2026</span>
        </div>
        <span class="v-separator"></span>
        <div class="top-info-item top-timing-item">
          <svg class="info-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span class="live-clock-time" id="liveClockTime">--:--:--</span>
          <span class="live-clock-badge" id="topLiveClockWrap" title="Business open/closed status">
            <span class="live-pulse-dot" aria-hidden="true"></span>
            <span class="live-clock-status" id="liveClockStatus">• Open Now</span>
          </span>
        </div>
      </div>
      <a href="tel:+919430047804" class="top-bar-phone proprietor-badge" aria-label="Proprietors Manoj & Rahul - Call 94300 47804">
        <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
        <span>Prop: Manoj &amp; Rahul</span>
      </a>
    </div>
  </header>

  <!-- Main Header -->
  <header class="main-header">
    <div class="site-container header-inner">
      <a href="index.html" class="brand-logo" aria-label="Sahu Traders Home">
        <img src="assets/images/branding/logo.svg" alt="Sahu Traders" width="240" height="48">
      </a>
      <div class="header-search">
        <form class="search-box" action="products.html" method="GET" role="search">
          <input type="text" name="search" class="search-input" placeholder="Search for Tiles, Cement, Sand, Bricks, Taps, Pipes..." aria-label="Search building materials">
          <button type="submit" class="search-btn" aria-label="Submit search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </button>
        </form>
      </div>
      <div class="header-actions">
        <a href="https://wa.me/919430047804" target="_blank" rel="noopener noreferrer" class="action-whatsapp" aria-label="Chat on WhatsApp">
          <div class="whatsapp-icon-wrap">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25D366"/><path fill="#FFFFFF" d="M17.5 14.4c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/></svg>
          </div>
          <div class="whatsapp-text-wrap">
            <span class="whatsapp-title">WhatsApp</span>
            <span class="whatsapp-sub">Chat with us</span>
          </div>
        </a>
        <span class="v-separator-dark"></span>
        <a href="enquiry.html" class="action-enquiry" aria-label="Go to Enquiry Form">
          <svg viewBox="0 0 24 24" fill="none" stroke="#FF7900" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
          <span>Enquiry</span>
        </a>
        <span class="v-separator-dark"></span>
        <a href="cart.html" class="action-cart" aria-label="View Enquiry Cart">
          <svg viewBox="0 0 24 24" fill="none" stroke="#03132C" stroke-width="2.2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
          <span class="cart-badge" aria-label="Cart items count">0</span>
        </a>
        <button type="button" class="mobile-menu-btn" aria-label="Open mobile navigation menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    </div>
  </header>

  <!-- Navigation Bar -->
  <nav class="main-nav" aria-label="Primary navigation">
    <div class="site-container">
      <ul class="nav-list">
        <li class="nav-item"><a href="index.html" class="nav-link"><svg viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg><span>Home</span></a></li>
        <li class="nav-item"><a href="products.html?category=tiles" class="nav-link"><span>Tiles</span></a></li>
        <li class="nav-item"><a href="products.html?category=cement" class="nav-link"><span>Cement</span></a></li>
        <li class="nav-item"><a href="products.html?category=sand" class="nav-link"><span>Sand &amp; Aggregate</span></a></li>
        <li class="nav-item"><a href="products.html?category=bricks" class="nav-link"><span>Bricks &amp; Blocks</span></a></li>
        <li class="nav-item"><a href="products.html?category=steel" class="nav-link"><span>Steel &amp; TMT</span></a></li>
        <li class="nav-item"><a href="products.html?category=plumbing" class="nav-link"><span>Plumbing &amp; Sanitary</span></a></li>
        <li class="nav-item"><a href="products.html?category=electrical" class="nav-link"><span>Electrical</span></a></li>
        <li class="nav-item"><a href="bulk-enquiry.html" class="nav-link"><span>Bulk Order</span></a></li>
        <li class="nav-item active"><a href="about.html" class="nav-link home-active"><span>About Us</span></a></li>
        <li class="nav-item"><a href="contact.html" class="nav-link"><span>Contact Us</span></a></li>
      </ul>
    </div>
  </nav>

  <!-- About Hero Banner -->
  <div class="about-hero-banner">
    <div class="site-container">
      <h1 class="about-hero-title">About <span>Sahu Traders</span></h1>
      <p class="about-hero-subtitle">Your Reliable Building Materials &amp; Tiles Destination in Samastipur, Bihar</p>
    </div>
  </div>

  <main class="site-container">
    <!-- Intro Card -->
    <div class="about-card">
      <div class="about-intro-grid">
        <div>
          <h2 style="font-size: 1.5rem; font-weight: 800; color: #08152D; margin-bottom: 12px;">Building Trust, Supplying Quality Across Bihar</h2>
          <p style="color: #475569; font-size: 0.95rem; line-height: 1.6; margin-bottom: 14px;">
            Sahu Traders, established in Kothia, Samastipur, is one of the region's leading building materials and tiles dealers. Managed by Manoj &amp; Rahul, we specialize in high-grade residential and commercial construction supplies including Simpolo vitrified tiles, branded cement, river sand (balu), crushed stone aggregate (gitti), red kiln bricks, TMT reinforcement steel, sanitaryware and electrical items.
          </p>
          <p style="color: #475569; font-size: 0.95rem; line-height: 1.6;">
            Serving individual home builders, contractors and commercial developers with direct site delivery across all 38 districts of Bihar.
          </p>
        </div>
        <div>
          <table class="business-profile-table">
            <tbody>
              <tr>
                <td>Business Name</td>
                <td><strong>Sahu Traders</strong></td>
              </tr>
              <tr>
                <td>Proprietor</td>
                <td><strong>Manoj &amp; Rahul</strong></td>
              </tr>
              <tr>
                <td>Business Type</td>
                <td>Building Materials &amp; Tiles</td>
              </tr>
              <tr>
                <td>Location</td>
                <td>Kothia, Samastipur, Bihar - 848122</td>
              </tr>
              <tr>
                <td>Phone &amp; WhatsApp</td>
                <td>+91 94300 47804</td>
              </tr>
              <tr>
                <td>Working Days</td>
                <td>Monday to Sunday (All 7 Days)</td>
              </tr>
              <tr>
                <td>Business Hours</td>
                <td>8:00 AM – 10:00 PM</td>
              </tr>
              <tr>
                <td>Featured Brand</td>
                <td>Simpolo Tiles &amp; Bathware</td>
              </tr>
              <tr>
                <td>Delivery Coverage</td>
                <td>All Over Bihar</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Complete Showroom Gallery Section -->
    <div class="about-card" id="showroom-gallery">
      <h2 style="font-size: 1.5rem; font-weight: 800; color: #08152D; margin-bottom: 8px;">Explore Our Physical Showroom</h2>
      <p style="color: #64748B; font-size: 0.92rem; margin-bottom: 24px;">Take a digital walkthrough of our tile, bathware and sanitaryware collections at Kothia, Samastipur.</p>

      <div class="showroom-strip-grid" style="grid-template-columns: repeat(4, 1fr); gap: 18px;">
        <a href="assets/images/shop/optimized/sahu-traders-storefront.webp" class="showroom-strip-card showroom-photo" aria-label="View Sahu Traders Storefront">
          <img src="assets/images/shop/thumbnails/sahu-traders-storefront-360.webp" alt="Sahu Traders Storefront" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/kitchen-tiles-display.webp" class="showroom-strip-card showroom-photo" aria-label="View Kitchen Tiles Display">
          <img src="assets/images/shop/thumbnails/kitchen-tiles-display-360.webp" alt="Kitchen Tiles Display" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/luxury-bathroom-display.webp" class="showroom-strip-card showroom-photo" aria-label="View Luxury Bathroom Display">
          <img src="assets/images/shop/thumbnails/luxury-bathroom-display-360.webp" alt="Luxury Bathroom Display" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/simpolo-tiles-showroom.webp" class="showroom-strip-card showroom-photo" aria-label="View Simpolo Tiles Showroom">
          <img src="assets/images/shop/thumbnails/simpolo-tiles-showroom-360.webp" alt="Simpolo Tiles Showroom" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/showroom-interior.webp" class="showroom-strip-card showroom-photo" aria-label="View Showroom Interior">
          <img src="assets/images/shop/thumbnails/showroom-interior-360.webp" alt="Showroom Interior" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/designer-wall-tiles-display.webp" class="showroom-strip-card showroom-photo" aria-label="View Designer Wall Tiles Display">
          <img src="assets/images/shop/thumbnails/designer-wall-tiles-display-360.webp" alt="Designer Wall Tiles Display" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/sanitaryware-collection.webp" class="showroom-strip-card showroom-photo" aria-label="View Sanitaryware Collection">
          <img src="assets/images/shop/thumbnails/sanitaryware-collection-360.webp" alt="Sanitaryware Collection" class="showroom-strip-img" loading="lazy">
        </a>
        <a href="assets/images/shop/optimized/premium-bathroom-display.webp" class="showroom-strip-card showroom-photo" aria-label="View Premium Bathroom Display">
          <img src="assets/images/shop/thumbnails/premium-bathroom-display-360.webp" alt="Premium Bathroom Display" class="showroom-strip-img" loading="lazy">
        </a>
      </div>
    </div>
  </main>

  <dialog class="showroom-viewer" aria-label="Showroom photo viewer">
    <div class="showroom-viewer-frame">
      <div class="showroom-viewer-toolbar">
        <button type="button" data-viewer-zoom aria-pressed="false">Zoom in</button>
        <button type="button" data-viewer-close autofocus>Close <span aria-hidden="true">&times;</span></button>
      </div>
      <div class="showroom-viewer-stage"><img alt=""></div>
      <div class="showroom-viewer-footer">
        <button type="button" data-viewer-previous aria-label="Previous photo">&larr;</button>
        <div class="showroom-viewer-caption" aria-live="polite">
          <span data-viewer-caption></span>
          <span class="showroom-viewer-counter" data-viewer-counter></span>
        </div>
        <button type="button" data-viewer-next aria-label="Next photo">&rarr;</button>
      </div>
    </div>
  </dialog>

` + footerHtml + `

  <script src="js/main.js"></script>
  <script src="js/showroom.js"></script>
</body>
</html>`;

fs.writeFileSync('about.html', aboutHtml);
console.log('Reconstructed about.html with complete showroom gallery and V2 footer');
