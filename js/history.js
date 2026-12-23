const form = document.getElementById("history-form");
const currencySelect = document.getElementById("currency");
const dateInput = document.getElementById("date");
const errorText = document.getElementById("error");
const submitButton = document.getElementById("submit-button");
const result = document.getElementById("result");

let todayRates = null;

function toInputDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function setupDateInput() {
  const today = toInputDate(new Date());

  dateInput.max = today;
  dateInput.value = today;
}

async function loadCurrencies() {
  try {
    todayRates = await getRates();

    for (const currency of todayRates.currencies) {
      const option = document.createElement("option");
      option.value = currency.code;
      option.textContent = `${currency.code} — ${currency.name}`;
      currencySelect.appendChild(option);
    }

    currencySelect.value = "USD";
  } catch (error) {
    errorText.textContent = "ვალუტების ჩატვირთვა ვერ მოხერხდა. სცადე გვერდის განახლება.";
  }
}

function checkForm() {
  const date = dateInput.value;

  if (!todayRates) {
    return "მონაცემები ჯერ არ ჩატვირთულა.";
  }
  if (!date) {
    return "აირჩიე თარიღი.";
  }
  if (date > dateInput.max) {
    return "მომავალი თარიღის კურსი ჯერ არ არსებობს.";
  }
  if (date < dateInput.min) {
    return "აირჩიე თარიღი 2000 წლიდან.";
  }
  return "";
}

async function showHistory(event) {
  event.preventDefault();
  errorText.textContent = "";
  result.hidden = true;

  const message = checkForm();
  if (message) {
    errorText.textContent = message;
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "იტვირთება...";

  try {
    const oldRates = await getRates(dateInput.value);
    if (!oldRates) {
      errorText.textContent = "ამ დღისთვის კურსი ვერ მოიძებნა, შეიძლება დასვენების დღე იყოს. სცადე სხვა თარიღი.";
      return;
    }

    const code = currencySelect.value;
    const oldCurrency = oldRates.currencies.find(item => item.code === code);
    const nowCurrency = todayRates.currencies.find(item => item.code === code);

    if (!oldCurrency) {
      errorText.textContent = "ამ თარიღზე ამ ვალუტის კურსი არ არსებობს.";
      return;
    }

    showResult(oldRates.date, oldCurrency, nowCurrency);
  } catch (error) {
    errorText.textContent = "მონაცემების ჩატვირთვა ვერ მოხერხდა. სცადე თავიდან.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "ნახვა";
  }
}

function showResult(oldDate, oldCurrency, nowCurrency) {
  const quantity = nowCurrency.quantity;
  const oldValue = oldCurrency.rate / oldCurrency.quantity * quantity;
  const nowValue = nowCurrency.rate;
  const percent = (nowValue - oldValue) / oldValue * 100;

  let summary = `${nowCurrency.name} ლართან მიმართებაში არ შეცვლილა.`;
  if (percent > 0) {
    summary = `${nowCurrency.name} ლართან მიმართებაში <span class="up">გაძვირდა ${percent.toFixed(2)}%-ით</span>.`;
  } else if (percent < 0) {
    summary = `${nowCurrency.name} ლართან მიმართებაში <span class="down">გაიაფდა ${Math.abs(percent).toFixed(2)}%-ით</span>.`;
  }

  result.innerHTML = `
    <h2>${quantity} ${nowCurrency.code} — ${nowCurrency.name}</h2>
    <table class="table">
      <thead>
        <tr>
          <th>თარიღი</th>
          <th class="num">კურსი</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${formatDate(oldDate)}</td>
          <td class="num">${oldValue.toFixed(4)} ₾</td>
        </tr>
        <tr>
          <td>დღეს, ${formatDate(todayRates.date)}</td>
          <td class="num">${nowValue.toFixed(4)} ₾</td>
        </tr>
      </tbody>
    </table>
    <p class="summary">${summary}</p>
  `;
  result.hidden = false;
}

form.addEventListener("submit", showHistory);

setupDateInput();
loadCurrencies();
