const form = document.getElementById("converter-form");
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from");
const toSelect = document.getElementById("to");
const swapButton = document.getElementById("swap");
const errorText = document.getElementById("error");
const result = document.getElementById("result");
const resultMain = document.getElementById("result-main");
const resultRate = document.getElementById("result-rate");
const quickBody = document.getElementById("quick-body");

const quickAmounts = [1, 5, 10, 50, 100, 500, 1000];
let currencies = [];

async function loadCurrencies() {
  try {
    const data = await getRates();
    currencies = data.currencies;
    currencies.unshift({ code: "GEL", name: "ქართული ლარი", quantity: 1, rate: 1 });

    fillSelect(fromSelect);
    fillSelect(toSelect);

    const params = new URLSearchParams(window.location.search);
    fromSelect.value = params.get("from") || "USD";
    if (!fromSelect.value) {
      fromSelect.value = "USD";
    }
    toSelect.value = "GEL";

    convert();
  } catch (error) {
    errorText.textContent = "კურსის ჩატვირთვა ვერ მოხერხდა. სცადე გვერდის განახლება.";
  }
}

function fillSelect(select) {
  for (const currency of currencies) {
    const option = document.createElement("option");
    option.value = currency.code;
    option.textContent = `${currency.code} — ${currency.name}`;
    select.appendChild(option);
  }
}

function findCurrency(code) {
  return currencies.find(currency => currency.code === code);
}

function priceInGel(currency) {
  return currency.rate / currency.quantity;
}

function formatAmount(value, digits) {
  if (value > 0 && value < 0.01) {
    return value.toPrecision(3);
  }
  return value.toFixed(digits);
}

function convert() {
  errorText.textContent = "";
  const amount = Number(amountInput.value);

  if (amountInput.value === "" || amount <= 0) {
    errorText.textContent = "შეიყვანე თანხა, რომელიც 0-ზე მეტია.";
    result.hidden = true;
    return;
  }

  if (fromSelect.value === toSelect.value) {
    errorText.textContent = "აირჩიე ორი სხვადასხვა ვალუტა.";
    result.hidden = true;
    return;
  }

  const from = findCurrency(fromSelect.value);
  const to = findCurrency(toSelect.value);
  const rate = priceInGel(from) / priceInGel(to);

  resultMain.innerHTML = `${amount} ${from.code} = <b>${formatAmount(amount * rate, 2)} ${to.code}</b>`;
  resultRate.textContent = `1 ${from.code} = ${formatAmount(rate, 4)} ${to.code} (${from.name} → ${to.name})`;

  quickBody.innerHTML = quickAmounts.map(value => `
    <tr>
      <td>${value} ${from.code}</td>
      <td class="num">${formatAmount(value * rate, 2)} ${to.code}</td>
    </tr>
  `).join("");

  result.hidden = false;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  convert();
});

swapButton.addEventListener("click", () => {
  const oldFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = oldFrom;
  convert();
});

loadCurrencies();
