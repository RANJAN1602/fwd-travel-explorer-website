
const UNSPLASH_API_KEY = 'Axw2JhrcTqBON1zl83B16u0CKn3dm2_7uYaCQR5BdD8'; 
const WEATHER_API_KEY = 'b83dfe1107dbc96110f4c1dd28c95999';

const mainTitle = document.getElementById('main-title');
const searchForm = document.getElementById('search-form');
const destinationInput = document.getElementById('destination-input');
const messageContainer = document.getElementById('message-container');
const loadingIndicator = document.getElementById('loading-indicator');
const destinationDetails = document.getElementById('destination-details');
const destinationTitle = document.getElementById('destination-title');
const weatherWidget = document.getElementById('weather-widget');
const photoGrid = document.getElementById('photo-grid');

window.addEventListener('DOMContentLoaded', () => {
    const titles = ['Travel Explorer', 'Ghumkkad', 'Wanderer'];
    let currentIndex = 0;

    function changeTitle() {
        mainTitle.textContent = titles[currentIndex];
        currentIndex = (currentIndex + 1) % titles.length;
    }
    
    // Cycle through header titles every 4 seconds
    setInterval(changeTitle, 4000);
    changeTitle(); // Set initial title
});

searchForm.addEventListener('submit', handleSearch);

async function handleSearch(e) {
    e.preventDefault();
    const query = destinationInput.value.trim();

    if (!query) {
        displayMessage('Please enter a destination.', 'error');
        return;
    }
    if (!UNSPLASH_API_KEY || !WEATHER_API_KEY || UNSPLASH_API_KEY === 'YOUR_UNSPLASH_API_KEY' || WEATHER_API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
        displayMessage('Please add your API keys in the script.js file.', 'error');
        return;
    }

    // Reset UI for new search
    destinationDetails.classList.add('hidden');
    messageContainer.classList.add('hidden');
    loadingIndicator.style.display = 'flex';
    photoGrid.innerHTML = '';
    weatherWidget.innerHTML = '';

    try {
        // Fetch data from both APIs concurrently
        const [images, weather] = await Promise.all([
            fetchImages(query, UNSPLASH_API_KEY),
            fetchWeather(query, WEATHER_API_KEY)
        ]);

        renderDestinationData(query, images, weather);

    } catch (error) {
        console.error('Error fetching data:', error);
        displayMessage(error.message, 'error');
    } finally {
        loadingIndicator.style.display = 'none';
    }
}

async function fetchImages(query, apiKey) {
    const url = `https://api.unsplash.com/search/photos?query=${query}&per_page=12&client_id=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Unsplash API error: ${response.statusText}. Check your API key and query.`);
    }
    const data = await response.json();
    if (data.results.length === 0) {
        throw new Error(`No images found for "${query}". Try a different destination.`);
    }
    return data.results;
}

async function fetchWeather(query, apiKey) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${apiKey}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`OpenWeatherMap API error: ${response.statusText}. Could not find weather for this location.`);
    }
    return await response.json();
}

function renderDestinationData(query, images, weather) {
    destinationTitle.textContent = query;
    
    images.forEach(img => {
        const imgElement = document.createElement('img');
        imgElement.src = img.urls.small;
        imgElement.alt = img.alt_description || `Image of ${query}`;
        imgElement.title = img.alt_description || `Image of ${query}`;
        imgElement.className = 'w-full h-full rounded-lg shadow-md hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300';
        photoGrid.appendChild(imgElement);
    });

    const temp = Math.round(weather.main.temp);
    const description = weather.weather[0].description;
    const icon = weather.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    const feelsLike = Math.round(weather.main.feels_like);

    weatherWidget.innerHTML = `
        <div class="flex items-center">
            <img src="${iconUrl}" alt="${description}" class="w-16 h-16 -ml-2 -mt-2">
            <div class="ml-2">
                <p class="text-3xl font-bold">${temp}°C</p>
                <p class="text-sm text-gray-600 capitalize">${description}</p>
                <p class="text-xs text-gray-500">Feels like ${feelsLike}°C</p>
            </div>
        </div>
    `;

    destinationDetails.classList.remove('hidden');
}

function displayMessage(text, type = 'info') {
    const icon = type === 'error' ? 
        `<svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>` :
        `<svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>`;
    
    const textColor = type === 'error' ? 'text-red-700' : 'text-gray-900';
    const messageColor = type === 'error' ? 'text-red-500' : 'text-gray-500';

    messageContainer.innerHTML = `
        ${icon}
        <h3 class="mt-2 text-sm font-medium ${textColor}">${type === 'error' ? 'An Error Occurred' : 'Information'}</h3>
        <p class="mt-1 text-sm ${messageColor}">${text}</p>
    `;
    messageContainer.classList.remove('hidden');
    destinationDetails.classList.add('hidden');
}