const ratesBody = document.getElementById("rates-body");
const rateDate = document.getElementById("rate-date");
const filterForm = document.getElementById("filter-form");
const searchInput = document.getElementById("search");
const changeSelect = document.getElementById("change");

let currencies = [];

async function loadRates() {
  try {
    const data = await getRates();
    currencies = data.currencies;
    rateDate.textContent = formatDate(data.date);
    showTable();
  } catch (error) {
    rateDate.textContent = "-";
    ratesBody.innerHTML = `<tr><td colspan="4" class="message error">კურსის ჩატვირთვა ვერ მოხერხდა. სცადე გვერდის განახლება.</td></tr>`;
  }
}

function showTable() {
  const text = searchInput.value.trim().toLowerCase();
  const change = changeSelect.value;

  const filtered = currencies.filter(currency => {
    const found = currency.code.toLowerCase().includes(text) || currency.name.toLowerCase().includes(text);

    if (change === "up") {
      return found && currency.diff > 0;
    }
    if (change === "down") {
      return found && currency.diff < 0;
    }
    return found;
  });

  if (filtered.length === 0) {
    ratesBody.innerHTML = `<tr><td colspan="4" class="message">ვალუტა ვერ მოიძებნა</td></tr>`;
    return;
  }

  ratesBody.innerHTML = filtered.map(currency => `
    <tr>
      <td><a href="converter.html?from=${currency.code}" class="code">${currency.code}</a></td>
      <td>${currency.quantity} ${currency.name}</td>
      <td class="num">${currency.rate.toFixed(4)}</td>
      <td class="num">${changeHtml(currency.diff)}</td>
    </tr>
  `).join("");
}

filterForm.addEventListener("submit", event => {
  event.preventDefault();
  showTable();
});

searchInput.addEventListener("input", showTable);
changeSelect.addEventListener("change", showTable);

loadRates();
