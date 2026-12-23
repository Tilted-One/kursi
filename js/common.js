const API_URL = "https://nbg.gov.ge/gw/api/ct/monetarypolicy/currencies/ka/json/";

const months = [
  "იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი",
  "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი"
];

async function getRates(date) {
  let url = API_URL;
  if (date) {
    url += "?date=" + date;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Request failed: " + response.status);
  }

  const data = await response.json();
  return data[0];
}

function formatDate(isoDate) {
  const parts = isoDate.slice(0, 10).split("-");
  const day = Number(parts[2]);
  const month = months[Number(parts[1]) - 1];
  return `${day} ${month} ${parts[0]}`;
}

function changeHtml(diff) {
  if (diff > 0) {
    return `<span class="arrow up">▲</span>${diff.toFixed(4)}`;
  }
  if (diff < 0) {
    return `<span class="arrow down">▼</span>${Math.abs(diff).toFixed(4)}`;
  }
  return "0.0000";
}
