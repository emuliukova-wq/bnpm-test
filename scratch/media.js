const previewImages = {
  "recipient-listing/73f37.png": "tezkor-icon.webp",
  "06f21.png": "cart-product-one.webp",
  "cb1c9.png": "cart-product-two.webp",
  "bdc84.png": "checkout-promo-two.webp",
  "c7461.png": "checkout-promo-one.webp",
  "flow-v3/success-533-60273-06f21.png": "confirmed-product.webp",
  "orders-v3/007c9.png": "orders-coin.webp",
  "flow-v3/winnerSheet-007c9.png": "orders-coin.webp"
};
function prototypeImage(path) {
  return previewImages[path] || "../assets/" + path;
}
