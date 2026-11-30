function readEnquiryArea(form) {
  const input = form.elements.namedItem('area');
  const area = input.value.trim();
  if (area) return area;
  input.value = '';
  input.reportValidity();
  return null;
}

function readEnquiryDelivery(form) {
  const addressInput = form.elements.namedItem('address');
  const pinInput = form.elements.namedItem('pincode');
  const address = addressInput.value.trim();
  const pincode = pinInput.value.trim();
  const error = form.querySelector('[data-delivery-error]');

  if (!address || !/^[0-9]{6}$/.test(pincode)) {
    error.textContent = !address ? 'Enter your full delivery address.' : 'Enter a 6-digit PIN code.';
    error.hidden = false;
    (address ? pinInput : addressInput).focus();
    return null;
  }

  error.hidden = true;
  return { address, pincode };
}

function openMaterialEnquiry(items, area, delivery = null) {
  const materials = items.map(({ name, quantity, unit }) =>
    `Product: ${name}\nQuantity: ${quantity}${unit ? ' ' + unit : ''}`
  );
  const message = [
    'Hello Sahu Traders,',
    materials.join('\n\n'),
    `Area: ${area}`,
    delivery
      ? `Delivery address: ${delivery.address}\nPIN code: ${delivery.pincode}\n\nPlease confirm availability, current prices and delivery charges.`
      : "Please confirm availability and today's prices."
  ].join('\n\n');
  window.open(`https://wa.me/919430047804?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
}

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

  form.addEventListener('submit', event => {
    event.preventDefault();
    const area = readEnquiryArea(form);
    if (!area) return;

    const quantity = form.elements.namedItem('quantity');
    if (!quantity.value.trim()) {
      quantity.value = '';
      quantity.reportValidity();
      return;
    }
    const wantsDelivery = event.submitter?.value === 'delivery';
    const delivery = wantsDelivery ? readEnquiryDelivery(form) : null;
    if (wantsDelivery && !delivery) return;

    openMaterialEnquiry([{ name: materialSelect.value, quantity: quantity.value.trim() }], area, delivery);
  });
});
