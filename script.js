const statusEl = document.querySelector('.status');
const weatherCard = document.getElementById('weatherCard');
const locationEl = document.getElementById('location');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const windEl = document.getElementById('wind');
const windDirectionEl = document.getElementById('windDirection');
const timeEl = document.getElementById('time');
const refreshBtn = document.getElementById('refreshBtn');

const weatherDescriptions = {
    0: 'Céu limpo',
    1: 'Parcialmente nublado',
    2: 'Nublado',
    3: 'Coberto',
    45: 'Neblina',
    48: 'Neblina gelada',
    51: 'Chuvisco leve',
    53: 'Chuvisco moderado',
    55: 'Chuvisco denso',
    56: 'Chuva gélida leve',
    57: 'Chuva gélida densa',
    61: 'Chuva fraca',
    63: 'Chuva moderada',
    65: 'Chuva forte',
    66: 'Chuva congelante leve',
    67: 'Chuva congelante forte',
    71: 'Neve fraca',
    73: 'Neve moderada',
    75: 'Neve forte',
    77: 'Granizo',
    80: 'Chuva de verão leve',
    81: 'Chuva de verão moderada',
    82: 'Chuva de verão forte',
    85: 'Neve leve',
    86: 'Neve forte',
    95: 'Tempestade',
    96: 'Tempestade com granizo leve',
    99: 'Tempestade com granizo forte',
};

function formatWindDirection(degree) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    const index = Math.round(degree / 45) % 8;
    return directions[index];
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

async function fetchWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Não foi possível buscar o clima.');
    return response.json();
}

async function getWeather() {
    statusEl.textContent = 'Obtendo geolocalização...';
    weatherCard.classList.add('hidden');

    if (!navigator.geolocation) {
        statusEl.textContent = 'Geolocalização não suportada pelo navegador.';
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                statusEl.textContent = 'Buscando clima para sua posição...';

                const data = await fetchWeather(latitude, longitude);
                const current = data.current_weather;

                locationEl.textContent = `Latitude ${latitude.toFixed(4)}, Longitude ${longitude.toFixed(4)}`;
                temperatureEl.textContent = `${current.temperature.toFixed(1)}°C`;
                descriptionEl.textContent = weatherDescriptions[current.weathercode] || 'Clima desconhecido';
                windEl.textContent = `${current.windspeed.toFixed(1)} km/h`;
                windDirectionEl.textContent = formatWindDirection(current.winddirection);
                timeEl.textContent = formatTime(current.time);

                statusEl.textContent = 'Clima atualizado.';
                weatherCard.classList.remove('hidden');
            } catch (error) {
                statusEl.textContent = error.message;
            }
        },
        (error) => {
            statusEl.textContent = `Erro de geolocalização: ${error.message}`;
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000,
        }
    );
}

refreshBtn.addEventListener('click', getWeather);
window.addEventListener('load', getWeather);
