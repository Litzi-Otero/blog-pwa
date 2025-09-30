import React, { useState, useEffect } from 'react';

const WeatherInfo = () => {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    // Cargar datos locales al inicio
    const savedWeather = localStorage.getItem('lastWeather');
    if (savedWeather) {
      setWeather(JSON.parse(savedWeather));
    }

    // Listener para fetchWeather (desde botón)
    const handleFetch = async (event) => {
      const position = event.detail;
      const apiKey = 'abae0bd480cbae080980372fee0fda3c'; // Tu API key
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${position.coords.latitude}&lon=${position.coords.longitude}&appid=${apiKey}&units=metric&lang=es`;
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Error en la red');
        const data = await response.json();
        setWeather(data);
        localStorage.setItem('lastWeather', JSON.stringify(data));
      } catch (error) {
        console.error('Error fetching weather:', error);
        setWeather({ weather: [{ description: 'Datos offline o error' }], main: { temp: 'N/A' } });
      }
    };

    document.addEventListener('fetchWeather', handleFetch);
    return () => document.removeEventListener('fetchWeather', handleFetch);
  }, []);

  return (
    <section className="weather-info">
      {weather ? (
        <>
          <p>Clima: {weather.weather[0].description}</p>
          <p>Temperatura: {weather.main.temp}°C</p>
        </>
      ) : (
        <p>Cargando datos...</p>
      )}
    </section>
  );
};

export default WeatherInfo;