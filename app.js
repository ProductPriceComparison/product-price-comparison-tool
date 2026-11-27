const form = document.getElementById("offer-form");
const productNameInput = document.getElementById("product-name");
const storeNameInput = document.getElementById("store-name");
const itemPriceInput = document.getElementById("item-price");
const deliveryFeeInput = document.getElementById("delivery-fee");
const searchInput = document.getElementById("search-input");
const comparisonList = document.getElementById("comparison-list");

const offerCount = document.getElementById("offer-count");
const productCount = document.getElementById("product-count");
const lowestPrice = document.getElementById("lowest-price");

const STORAGE_KEY = "product-price-comparison-offers";
const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP"
});

let offers = [];

try {
  const savedOffers = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (Array.isArray(savedOffers)) {
    offers = savedOffers;
  }
} catch {
  offers = [];
}

function saveOffers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(offers));
}

function getProductKey(name) {
  return name.trim().toLocaleLowerCase();
}

function render() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase();

  const visibleOffers = offers.filter((offer) =>
    offer.productName.toLocaleLowerCase().includes(searchTerm)
  );

  const groups = new Map();

  for (const offer of visibleOffers) {
    const key = getProductKey(offer.productName);

    if (!groups.has(key)) {
      groups.set(key, []);
    }

    groups.get(key).push(offer);
  }

  offerCount.textContent = offers.length;
  productCount.textContent = new Set(
    offers.map((offer) => getProductKey(offer.productName))
  ).size;

  if (offers.length === 0) {
    lowestPrice.textContent = peso.format(0);
  } else {
    const lowestOffer = offers.reduce((lowest, offer) =>
      offer.totalPrice < lowest.totalPrice ? offer : lowest
    );
    lowestPrice.textContent = peso.format(lowestOffer.totalPrice);
  }

  comparisonList.replaceChildren();

  if (groups.size === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent =
      offers.length === 0
        ? "Wala pang price offers. Magdagdag ng produkto mula sa form sa itaas."
        : "Walang produktong tumugma sa iyong search.";
    comparisonList.append(emptyMessage);
    return;
  }

  for (const productOffers of groups.values()) {
    productOffers.sort((a, b) => a.totalPrice - b.totalPrice);
    comparisonList.append(createProductCard(productOffers));
  }
}

function createProductCard(productOffers) {
  const card = document.createElement("article");
  card.className = "comparison-card";

  const title = document.createElement("h3");
  title.className = "comparison-title";
  title.textContent = productOffers[0].productName;

  const offerList = document.createElement("div");
  offerList.className = "offer-list";

  const bestOffer = productOffers[0];

  for (const offer of productOffers) {
    const row = document.createElement("div");
    row.className = "offer-row";

    if (offer.id === bestOffer.id) {
      row.classList.add("best-deal");
    }

    const details = document.createElement("div");
    details.className = "offer-details";

    const store = document.createElement("strong");
    store.textContent = offer.storeName;

    const breakdown = document.createElement("span");
    breakdown.textContent =
      `${peso.format(offer.itemPrice)} product price + ` +
      `${peso.format(offer.deliveryFee)} delivery`;

    details.append(store, breakdown);

    const total = document.createElement("div");
    total.className = "offer-total";

    const totalPrice = document.createElement("strong");
    totalPrice.textContent = peso.format(offer.totalPrice);

    total.append(totalPrice);

    if (offer.id === bestOffer.id) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Lowest total";
      total.append(badge);
    }

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute(
      "aria-label",
      `Delete ${offer.productName} offer from ${offer.storeName}`
    );

    deleteButton.addEventListener("click", () => {
      offers = offers.filter((savedOffer) => savedOffer.id !== offer.id);
      saveOffers();
      render();
    });

    row.append(details, total, deleteButton);
    offerList.append(row);
  }

  card.append(title, offerList);
  return card;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const productName = productNameInput.value.trim();
  const storeName = storeNameInput.value.trim();
  const itemPrice = Number(itemPriceInput.value);
  const deliveryFee = Number(deliveryFeeInput.value || 0);

  if (!productName || !storeName) {
    return;
  }

  if (
    !Number.isFinite(itemPrice) ||
    !Number.isFinite(deliveryFee) ||
    itemPrice < 0 ||
    deliveryFee < 0
  ) {
    alert("Maglagay ng valid na presyo at delivery fee na hindi bababa sa zero.");
    return;
  }

  offers.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    productName,
    storeName,
    itemPrice,
    deliveryFee,
    totalPrice: itemPrice + deliveryFee
  });

  saveOffers();
  form.reset();
  deliveryFeeInput.value = "0";
  productNameInput.focus();
  render();
});

searchInput.addEventListener("input", render);

render();let deferredInstallPrompt = null;

const installButton = document.getElementById("install-button");

if (installButton) {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;

    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;

    await promptEvent.prompt();
    await promptEvent.userChoice;
    installButton.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installButton.hidden = true;
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch((error) => console.error("Service worker setup failed:", error));
  });
}