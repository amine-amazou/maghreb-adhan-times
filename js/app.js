let countdownInterval;

function updatePrayerTimes() {
  const cityName = document.getElementById('location').value;
  const dateInput = document.getElementById('date').value;
  const coords = cityCoords[cityName];

  if (!coords) return alert("يرجى اختيار مدينة من القائمة");

  const date = new Date(dateInput);
  const coordinates = new adhan.Coordinates(coords.lat, coords.lng);
  const params = adhan.CalculationMethod.UmmAlQura();
  params.fajrAngle = 18;
  params.ishaAngle = 17;
  params.adjustments.fajr = 1;
  params.adjustments.dhuhr = 5;
  const prayerTimes = new adhan.PrayerTimes(coordinates, date, params);

  const prayerList = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  prayerList.forEach(prayer => {
    const row = document.querySelector(`tr[data-prayer="${prayer}"]`);
    const time = prayerTimes[prayer];
    
    row.cells[1].innerText = time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  });

  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    const now = new Date();
    const nextPrayer = prayerTimes.nextPrayer();
    const nextTime = prayerTimes.timeForPrayer(nextPrayer);

    prayerList.forEach(p => {
        const row = document.querySelector(`tr[data-prayer="${p}"]`);
        if (p === nextPrayer) {
            row.classList.add('next-prayer'); // Optional: highlights the row
            row.cells[2].innerText = formatCountdown(nextTime - now);
        } else {
            row.classList.remove('next-prayer');
            row.cells[2].innerText = "—";
        }
    });
  }, 1000);
}

function formatCountdown(ms) {
  if (ms < 0) return "00:00:00";
  const totalSecs = Math.floor(ms / 1000);
  const h = Math.floor(totalSecs / 3600).toString().padStart(2, '0');
  const m = Math.floor((totalSecs % 3600) / 60).toString().padStart(2, '0');
  const s = (totalSecs % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

window.onload = function() {
  const today = new Date();
  const formattedDate = today.toISOString().split('T')[0];
  document.getElementById('date').value = formattedDate;
  document.getElementById('updateBtn').addEventListener('click', updatePrayerTimes);
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

