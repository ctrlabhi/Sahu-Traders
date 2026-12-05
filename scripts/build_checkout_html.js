const fs = require('fs');

const cartHtml = fs.readFileSync('cart.html', 'utf8');
const headerPart = cartHtml.slice(0, cartHtml.indexOf('<!-- Main Cart Section -->'))
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Order Review &amp; Checkout | Sahu Traders</title>')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Review your building material order, enter delivery or pickup details, download PDF order summary, and submit via WhatsApp to Sahu Traders.">')
  .replace(/<style>[\s\S]*?<\/style>\s*/, '')
  .replace('<link rel="stylesheet" href="css/order-summary.css">', '<link rel="stylesheet" href="css/order-summary.css">\n  <link rel="stylesheet" href="css/checkout.css">')
  .replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Order Review &amp; Checkout | Sahu Traders">')
  .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Review your selected building materials, download PDF order summary, and place your order request via WhatsApp.">');

const footerStart = cartHtml.indexOf('<footer class="main-footer-v2');
const footerEnd = cartHtml.indexOf('</footer>') + '</footer>'.length;
const footerPart = cartHtml.slice(footerStart, footerEnd);

const mainSection = `<!-- Main Checkout Section -->
  <main id="main-content" style="padding: 36px 0 60px;">
    <div class="site-container" style="max-width: 1180px;">
      <div class="section-header" style="margin-top: 0;">
        <h1 class="section-title">Order Review &amp; Checkout</h1>
      </div>

      <!-- Empty Cart Guard -->
      <div id="checkoutEmpty" hidden style="text-align: center; padding: 54px 20px; background: #FFF; border-radius: 12px; border: 1px solid #E2E8F0;">
        <svg style="width: 56px; height: 56px; stroke: #CBD5E1; margin-bottom: 16px;" viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
        <h2 style="color: #03122E; font-size: 1.25rem; margin-bottom: 8px;">Your Material Cart is Empty</h2>
        <p style="color: #64748B; font-size: 0.92rem; margin-bottom: 24px;">Please add building materials or tiles to your cart before proceeding to checkout.</p>
        <a href="products.html" class="hero-cta-btn" style="display: inline-flex;">Browse Catalogue</a>
      </div>

      <!-- Two-Column Checkout Layout -->
      <div id="checkoutMain" class="checkout-layout" hidden>
        <!-- Left Column: Delivery, Customer Details & Payment Info -->
        <div>
          <form id="checkoutForm" novalidate>
            <!-- 1. Delivery or Store Pickup -->
            <section class="checkout-card" aria-labelledby="delivery-heading">
              <h2 class="checkout-card-heading" id="delivery-heading">
                <span><span class="checkout-step-badge">1</span>Delivery or Store Pickup</span>
              </h2>
              <div class="delivery-method-grid">
                <label class="delivery-option-label">
                  <input type="radio" name="deliveryMethod" value="delivery" checked>
                  <span>
                    <span class="delivery-option-title">Home / Site Delivery</span>
                    <span class="delivery-option-sub">Supply across all 38 districts of Bihar</span>
                  </span>
                </label>
                <label class="delivery-option-label">
                  <input type="radio" name="deliveryMethod" value="pickup">
                  <span>
                    <span class="delivery-option-title">Store Pickup</span>
                    <span class="delivery-option-sub">Collect from Kothia showroom</span>
                  </span>
                </label>
              </div>

              <div id="deliveryConfirmBanner" class="delivery-info-banner">
                Delivery charges and availability will be confirmed by Sahu Traders.
              </div>

              <div id="storePickupInfo" class="pickup-store-box" hidden>
                <h3>Sahu Traders — Showroom Pickup</h3>
                <p><strong>Address:</strong> Kothia, Samastipur, Bihar - 848122</p>
                <p><strong>Working Hours:</strong> Monday to Sunday, 8:00 AM - 10:00 PM</p>
                <a href="https://maps.app.goo.gl/7EXvJ3gmepK197v2A" data-business-map target="_blank" rel="noopener noreferrer" class="btn-store-directions">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>
                  <span>Get Directions</span>
                </a>
              </div>
            </section>

            <!-- 2. Customer & Address Details -->
            <section class="checkout-card" aria-labelledby="customer-heading">
              <h2 class="checkout-card-heading" id="customer-heading">
                <span><span class="checkout-step-badge">2</span>Customer Details</span>
              </h2>
              <div class="checkout-form-grid">
                <div>
                  <label for="custName" class="checkout-label">Full Name <span class="req">*</span></label>
                  <input type="text" id="custName" name="fullName" class="checkout-input" maxlength="100" autocomplete="name" placeholder="Enter your full name" required>
                  <p class="field-error-msg" id="err-custName" role="alert" hidden></p>
                </div>

                <div>
                  <label for="custMobile" class="checkout-label">Mobile Number <span class="req">*</span></label>
                  <input type="tel" id="custMobile" name="mobile" class="checkout-input" inputmode="numeric" maxlength="10" autocomplete="tel-national" placeholder="10-digit mobile number" required>
                  <p class="field-error-msg" id="err-custMobile" role="alert" hidden></p>
                </div>

                <div>
                  <label for="custAltMobile" class="checkout-label">Alternate Mobile Number (Optional)</label>
                  <input type="tel" id="custAltMobile" name="altMobile" class="checkout-input" inputmode="numeric" maxlength="10" placeholder="Optional 10-digit number">
                  <p class="field-error-msg" id="err-custAltMobile" role="alert" hidden></p>
                </div>

                <div>
                  <label for="custType" class="checkout-label">Customer Type <span class="req">*</span></label>
                  <select id="custType" name="customerType" class="checkout-select" required></select>
                  <p class="field-error-msg" id="err-custType" role="alert" hidden></p>
                </div>

                <!-- Delivery Address Fields -->
                <div id="deliveryAddressFields" class="checkout-field-full checkout-form-grid" style="margin-top: 4px;">
                  <div class="checkout-field-full">
                    <label for="custAddress" class="checkout-label">Delivery Address <span class="req">*</span></label>
                    <input type="text" id="custAddress" name="address" class="checkout-input" maxlength="240" autocomplete="street-address" placeholder="House / Site / Road / Street details">
                    <p class="field-error-msg" id="err-custAddress" role="alert" hidden></p>
                  </div>

                  <div>
                    <label for="custCity" class="checkout-label">Village / Town / City <span class="req">*</span></label>
                    <input type="text" id="custCity" name="city" class="checkout-input" maxlength="100" autocomplete="address-level2" placeholder="e.g. Kothia">
                    <p class="field-error-msg" id="err-custCity" role="alert" hidden></p>
                  </div>

                  <div>
                    <label for="custDistrict" class="checkout-label">District (Bihar) <span class="req">*</span></label>
                    <select id="custDistrict" name="district" class="checkout-select"></select>
                    <p class="field-error-msg" id="err-custDistrict" role="alert" hidden></p>
                  </div>

                  <div>
                    <label for="custState" class="checkout-label">State</label>
                    <input type="text" id="custState" name="state" class="checkout-input" value="Bihar" readonly style="background: #F1F5F9; font-weight: 700;">
                  </div>

                  <div>
                    <label for="custPincode" class="checkout-label">PIN Code <span class="req">*</span></label>
                    <input type="text" id="custPincode" name="pincode" class="checkout-input" inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="6-digit PIN (e.g. 848122)">
                    <p class="field-error-msg" id="err-custPincode" role="alert" hidden></p>
                  </div>

                  <div class="checkout-field-full">
                    <label for="custLandmark" class="checkout-label">Landmark (Optional)</label>
                    <input type="text" id="custLandmark" name="landmark" class="checkout-input" maxlength="150" placeholder="Near school, chowk, temple, etc.">
                  </div>
                </div>

                <div class="checkout-field-full">
                  <label for="custInstructions" class="checkout-label">Additional Instructions (Optional)</label>
                  <textarea id="custInstructions" name="instructions" class="checkout-textarea" maxlength="400" placeholder="Preferred delivery timing, site contact person, or material notes..."></textarea>
                </div>
              </div>
            </section>

            <!-- 3. Payment Information -->
            <section class="checkout-card" aria-labelledby="payment-heading">
              <h2 class="checkout-card-heading" id="payment-heading">
                <span><span class="checkout-step-badge">3</span>Payment Information</span>
              </h2>
              <div class="payment-status-grid">
                <div class="payment-stat-box">
                  <span class="payment-stat-label">Payment Method</span>
                  <span class="payment-stat-value">To be confirmed with Sahu Traders</span>
                </div>
                <div class="payment-stat-box">
                  <span class="payment-stat-label">Payment Status</span>
                  <span class="payment-stat-value">Not Paid</span>
                </div>
                <div class="payment-stat-box">
                  <span class="payment-stat-label">Order Status</span>
                  <span class="payment-stat-value status-pending">Awaiting Confirmation</span>
                </div>
              </div>
            </section>
          </form>
        </div>

        <!-- Right Column: Order Review & Final Actions -->
        <aside class="checkout-review-sticky" aria-label="Order Review and Actions">
          <div class="checkout-card">
            <h2 class="checkout-card-heading" style="margin-bottom: 12px;">
              <span>Order Review</span>
              <a href="cart.html" style="font-size: 0.82rem; font-weight: 700; color: #FF7800; text-decoration: none;">Edit Cart</a>
            </h2>

            <div class="order-ref-banner">
              <div>
                <div style="font-size: 0.7rem; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.5px;">Order Reference</div>
                <div class="order-ref-code" id="reviewOrderRef">ST-YYYYMMDD-XXXXXX</div>
              </div>
              <div class="order-ref-time" id="reviewOrderTime">--/--/----</div>
            </div>

            <div class="review-items-list" id="reviewItemsList"></div>

            <div class="summary-line">
              <span>Total Product Lines</span>
              <strong id="reviewLinesCount">0</strong>
            </div>
            <div class="summary-line">
              <span>Estimated Material Subtotal</span>
              <strong id="reviewSubtotal">₹ 0</strong>
            </div>
            <div class="summary-line">
              <span>Delivery Charges</span>
              <strong>To be confirmed</strong>
            </div>
            <hr class="summary-divider">
            <div class="summary-total-line">
              <span>Estimated Order Total</span>
              <span class="summary-total-amount" id="reviewTotal">₹ 0</span>
            </div>

            <div class="amount-words-box" id="reviewAmountWords">
              <strong>Amount in Words:</strong> Zero Rupees Only
            </div>

            <div class="checkout-actions-stack">
              <button type="button" id="btnDownloadPdf" class="btn-pdf-download">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                <span>Download Order Summary (PDF)</span>
              </button>

              <button type="button" id="btnPlaceWhatsapp" class="btn-whatsapp-order">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.2.3-.4.1-.1.1-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3z"/></svg>
                <span>Place Order via WhatsApp</span>
              </button>

              <button type="button" id="btnSharePdf" class="btn-secondary-outline" hidden>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                <span>Share Order PDF</span>
              </button>

              <div class="secondary-actions-row">
                <a href="cart.html" class="btn-secondary-outline">Edit Cart</a>
                <button type="button" id="btnCopyOrder" class="btn-secondary-outline">Copy Order Details</button>
              </div>
            </div>

            <div id="longOrderWarning" class="long-order-warning" hidden>
              <strong>Large Order Notice:</strong> Because your order contains many materials, WhatsApp opened with a summary. Please attach the downloaded PDF file in WhatsApp so Sahu Traders receives the full list.
            </div>

            <div id="orderStatusFeedback" class="order-status-feedback" role="status" hidden>
              <strong>Order Request Prepared</strong>
              <span data-status-detail>Your order summary is ready. Send the prepared message in WhatsApp to complete your order request. Your order will be confirmed by Sahu Traders.</span>
              <div style="margin-top: 10px;">
                <button type="button" id="btnClearCartManual" class="btn-secondary-outline" style="font-size: 0.78rem; min-height: 34px; padding: 4px 10px;">Clear Cart Manually</button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </main>`;

const scriptsPart = `
  <script src="js/main.js"></script>
  <script src="js/order-summary.js"></script>
  <script src="js/whatsapp-order.js"></script>
  <script src="js/checkout.js"></script>
</body>
</html>`;

fs.writeFileSync('checkout.html', headerPart + mainSection + '\n\n  ' + footerPart + '\n' + scriptsPart, 'utf8');
console.log('Generated checkout.html successfully!');
