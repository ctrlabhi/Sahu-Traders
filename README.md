# Sahu Traders – Building Materials & Tiles Website
### Official Production-Ready Frontend Platform

A complete, production-ready, pixel-perfect, fully responsive website built for **Sahu Traders** strictly adhering to the official visual reference design authority.

---

## 📌 Verified Business Information

- **Business Name:** Sahu Traders
- **Owner / Proprietor:** Rahul Kumar
- **Business Type:** Building Materials & Tiles
- **Full Address:** Kothia, Samastipur, Bihar, India - 848122
- **Direct Phone:** [+91 94300 47804](tel:+919430047804)
- **WhatsApp Support:** [+91 94300 47804](https://wa.me/919430047804)
- **Working Days:** Monday to Sunday (All 7 Days)
- **Business Hours:** 8:00 AM – 10:00 PM
- **Delivery Coverage:** All Over Bihar (All 38 Districts)
- **Delivery Charges:** Confirmed manually based on order quantity and delivery site location
- **Featured Tiles Brand:** Simpolo Ceramics
- **Website Language:** English only

---

## 🚀 Centralized Configuration & Data Management

### 1. Business Configuration (`data/business.json`)
All editable business details are managed centrally:
```json
{
  "businessName": "Sahu Traders",
  "ownerName": "Rahul Kumar",
  "phone": "+919430047804",
  "whatsapp": "919430047804",
  "address": "Kothia, Samastipur, Bihar, India",
  "pinCode": "848122",
  "openingTime": "08:00",
  "closingTime": "22:00",
  "workingDays": "Monday to Sunday",
  "deliveryCoverage": "All Over Bihar",
  "deliveryChargeMode": "manual",
  "googleMapsUrl": "",
  "websiteDomain": "",
  "language": "en",
  "pricingMode": "demo"
}
```
- **Pricing Mode:** Can be switched from `"demo"` to `"verified"`.
- **Google Maps:** Add the exact Google Maps URL in `"googleMapsUrl"` to automatically update directions buttons on the Contact page.
- **Static Fallback:** All HTML pages contain verified static fallback contact information if JavaScript is disabled.

### 2. Centralized Product Catalog (`data/products.json`)
Contains 50 products across all 8 building material categories:
1. `Tiles & Wall Tiles` (including dedicated Simpolo Collection, Vitrified Slabs, Floor, Wall, Bathroom, Kitchen, Outdoor Pavers)
2. `Cement` (UltraTech, ACC, Dalmia, JK Super, PPC & OPC 53 Grade)
3. `Sand (Balu)` (Fine Yellow Balu for Slab, Coarse River Sand for Masonry, Plaster Sand, Bulk Tipper Supply)
4. `Aggregate (Gitti)` (10mm Gitti, 20mm Gitti, 40mm Soling, Combined Concrete Mix, Stone Dust)
5. `Bricks & Blocks` (Class-1 Red Kiln Bricks, AAC Lightweight Blocks, Solid Concrete Blocks, Fly Ash Bricks, Perforated Bricks)
6. `Steel & TMT Bar` (Tata Tiscon 550D, Jindal Panther Fe 550D, 18-Gauge Binding Wire, 8mm Stirrups / Rings, MS Pipes)
7. `Plumbing & Sanitary` (Basin Mixer Taps, Ceramic Wash Basins, Supreme 110mm PVC SWR Pipes, CPVC Pipes, Water Closets, Overhead Tanks)
8. `Electrical Items` (Havells Modular Switch Boards, Polycab 2.5mm & 1.5mm FR Wires, Philips 9W LED Bulbs, 20W Battens, MCB Isolators, Fan Regulators)

Each product supports:
- `id`, `name`, `category`, `categorySlug`, `subcategory`, `brand`, `description`, `specifications`, `images`, `price`, `unit`, `minimumQuantity`, `featured`, `priceVerificationStatus`, `searchKeywords`.

Units supported per product: `Kg`, `Bag`, `Ton`, `Piece`, `Sq. Ft.`, `CFT`, `Box`, `Bundle`, `Meter`.

---

## 📁 File Structure

```
sahu-traders/
├── index.html                  # Homepage (Desktop, Tablet, Mobile visual match)
├── products.html               # Product catalogue with Simpolo & category filter
├── product-details.html        # Reusable product page with gallery & live subtotal
├── cart.html                   # Enquiry cart with 38 Bihar districts & WhatsApp checkout
├── enquiry.html                # General material price quotation enquiry
├── bulk-enquiry.html           # Dedicated contractor & builder bulk site quotation
├── about.html                  # About Sahu Traders, Rahul Kumar & shop facilities
├── contact.html                # Official contact, working hours, maps & directions
├── css/
│   ├── style.css               # Design system, navy/orange theme, desktop layout
│   └── responsive.css          # Breakpoints for tablet (4 cols) & smartphone (3 cols)
├── js/
│   ├── main.js                 # Global engine: Slider, dynamic search, cart badge
│   ├── products.js             # Dynamic catalog renderer, Simpolo filters, subtotal calculator
│   ├── product-details.js      # Product detail page renderer, specs, WhatsApp format
│   └── enquiry.js              # Form validation & Bihar districts WhatsApp compiler
├── data/
│   ├── business.json           # Centralized business settings
│   └── products.json           # Centralized 50-item product catalog
├── assets/
│   ├── branding/               # Sahu Traders SVG logo & marks
│   ├── banners/                # Hero slider showcase & promo banners (WebP)
│   ├── categories/             # 8 product category thumbnails (WebP)
│   ├── products/               # Individual product images (WebP)
│   ├── shop/                   # Dedicated folder ready for original shop photos
│   ├── icons/                  # 21 scalable SVG icons
│   └── fonts/                  # Typography
├── favicon.svg                 # Browser favicon
├── robots.txt                  # Search engine crawling rules
├── sitemap.xml                 # XML sitemap with all subpages
└── README.md                   # Documentation & setup instructions
```

---

## 📷 Adding Original Shop Photographs

The `assets/shop/` directory is prepared for original shop and yard photographs provided by Rahul Kumar:
1. Place photograph files into `assets/shop/` (e.g., `shop-front.webp`, `tiles-display.webp`, `materials-yard.webp`).
2. In `about.html`, replace the placeholder in `#shopPhotosContainer` with the image elements. The layout will adapt automatically without shifting existing components.

---

## 🌐 Custom Domain & Static Hosting Setup

### Connecting a Future Custom Domain (e.g., `sahutraders.com`)

1. **GitHub Pages:**
   - In your repository, go to **Settings** -> **Pages**.
   - Under **Custom domain**, enter `www.sahutraders.com` (or `sahutraders.com`).
   - Check **Enforce HTTPS**.
   - A `CNAME` file will be created automatically in your repository root.
2. **DNS Configuration at your Domain Registrar (e.g. GoDaddy, Namecheap):**
   - Add a `CNAME` record: Host `www` -> Value `<your-username>.github.io`.
   - Add `A` records for root domain pointing to GitHub's IPs:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
3. Update `"websiteDomain"` in `data/business.json` to `"https://www.sahutraders.com"`.

---

## 💬 WhatsApp Integration Specification

Target: `https://wa.me/919430047804`

1. **Product Enquiry:**
   ```
   Hello Sahu Traders,

   I would like to enquire about the following material:

   Product: [Product Name]
   Brand: [Brand]
   Quantity: [Quantity] [Unit]
   Indicative Price: Rs. [Price] / [Unit]
   Estimated Subtotal: Rs. [Subtotal]

   Please confirm availability, final pricing and delivery charges for my site in Bihar.

   Thank you.
   ```

2. **Bulk Order Enquiry (`bulk-enquiry.html`):**
   Formatted contractor quotation containing contact person, company name, mobile, expected delivery date, materials list, estimated quantity, site address, and selected Bihar district.

3. **Enquiry Cart (`cart.html`):**
   Itemized bill-of-materials with individual product names, units, quantities, indicative prices, estimated subtotal, overall estimated material cost, customer name, mobile, full delivery address, district (from all 38 Bihar districts), PIN code, and required delivery date.
