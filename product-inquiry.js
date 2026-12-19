const telegramUsername = "Druglord489";

export function createProductInquiryMessage(product, productUrl) {
  const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
  const quantityNumber = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
  const quantity = `${quantityNumber.format(product.quantity)} ${product.quantityUnit || "lb"}`;

  return [
    "Hello CBD Vapes & Hemp-Derived Products Shop,",
    "",
    "I am interested in purchasing this product:",
    `Product: ${product.name}`,
    `Category: ${product.category}`,
    `Price: ${currency.format(product.price)}`,
    `Quantity listed: ${quantity}`,
    `Description: ${product.description}`,
    "Quantity I am interested in: [Enter quantity]",
    `Product link: ${productUrl}`,
    "",
    "Please let me know about availability and the next steps.",
    "",
    "My name: [Enter your name]",
    "My location: [Enter your city and country]",
  ].join("\n");
}

export function createTelegramInquiryUrl(product, productUrl) {
  const message = createProductInquiryMessage(product, productUrl);
  return `https://t.me/${telegramUsername}?text=${encodeURIComponent(message)}`;
}
