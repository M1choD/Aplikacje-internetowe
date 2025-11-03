document.getElementById("getWeatherBtn").addEventListener("click", () => {
    const city = document.getElementById("cityInput").value.trim();
    const resultDiv = document.getElementById("result");

    if (!city) {
        resultDiv.textContent = "Wpisz nazwę miasta.";
        return;
    }

    const apiKey = "7ded80d91f2b280ec979100cc8bbba94";

    /* Aktualna pogoda – XMLHttpRequest */
    const currentWeatherUrl =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=pl`;

    const xhr = new XMLHttpRequest();
    xhr.open("GET", currentWeatherUrl);
    xhr.onload = function () {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);

            // ✅ log do konsoli
            console.log("Current weather response:", data);

            const currentInfo =
                `Aktualna pogoda w ${data.name}: ${data.weather[0].description}, ` +
                `temp: ${data.main.temp}°C`;
            resultDiv.innerHTML = `<p>${currentInfo}</p>`;
        } else {
            resultDiv.textContent = "Nie udało się pobrać pogody bieżącej.";
        }
    };
    xhr.onerror = function () {
        resultDiv.textContent = "Błąd połączenia przy pobieraniu pogody bieżącej.";
    };
    xhr.send();

    const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric&lang=pl`;

    fetch(forecastUrl)
        .then(res => {
            if (!res.ok) throw new Error("Błąd pobierania prognozy");
            return res.json();
        })
        .then(data => {

            console.log("Forecast response:", data);

            const list = data.list.slice(0, 5);
            const forecastHtml = list
                .map(entry => {
                    const date = entry.dt_txt;
                    const desc = entry.weather[0].description;
                    const temp = entry.main.temp;
                    return `<li>${date}: ${desc}, ${temp}°C</li>`;
                })
                .join("");

            resultDiv.innerHTML += `<h3>Prognoza:</h3><ul>${forecastHtml}</ul>`;
        })
        .catch(() => {
            resultDiv.innerHTML += "<p>Nie udało się pobrać prognozy.</p>";
        });
});
