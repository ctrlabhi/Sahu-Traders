/**
 * SAHU TRADERS - ENQUIRY FORM LOGIC
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('enquiryForm');
  if (!form) return;

  // Pre-fill type or material from URL parameter if present
  const urlParams = new URLSearchParams(window.location.search);
  const typeParam = urlParams.get('type');
  const materialParam = urlParams.get('material');
  const materialSelect = document.getElementById('prodMaterial');

  if (materialParam && materialSelect) {
    materialSelect.value = materialParam;
  } else if (typeParam && materialSelect) {
    if (typeParam === 'bulk') {
      window.location.href = 'bulk-enquiry.html';
      return;
    } else if (typeParam === 'cement-sand') {
      materialSelect.value = 'River Sand (Fine Yellow Balu for Slab)';
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const material = document.getElementById('prodMaterial').value;
    const qty = document.getElementById('prodQty').value.trim();
    const location = document.getElementById('deliveryLocation').value.trim();
    const district = document.getElementById('deliveryDistrict').value;
    const pin = document.getElementById('deliveryPin').value.trim();
    const date = document.getElementById('deliveryDate').value;
    const notes = document.getElementById('additionalNotes').value.trim();

    if (!name || !phone || !material || !qty || !location || !district || !pin) {
      alert('Please fill in all required fields marked with *');
      return;
    }

    // Build formatted WhatsApp message matching Section 11 format
    let msg = `Hello Sahu Traders,\n\n`;
    msg += `I would like to enquire about the following materials:\n\n`;
    msg += `Product: ${material}\n`;
    msg += `Quantity: ${qty}\n`;
    msg += `Price: Contact for Price\n\n`;
    msg += `Customer Name: ${name}\n`;
    msg += `Mobile Number: ${phone}\n`;
    msg += `Delivery Location: ${location}\n`;
    msg += `District: ${district} (Bihar)\n`;
    msg += `PIN Code: ${pin}\n`;
    if (date) msg += `Required Delivery Date: ${date}\n`;
    if (notes) msg += `Additional Requirements: ${notes}\n`;
    msg += `\nPlease confirm availability, final pricing and delivery charges.\n\nThank you.`;

    const waUrl = `https://wa.me/919430047804?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank');
  });
});
