// Route params expected by WeatherScreen. Keeping this in one place means
// every screen sends the same, complete data.
export function getWeatherParams(destination) {
    return {
        locationName: destination.name,
        province: destination.province,
        latitude: destination.latitude,
        longitude: destination.longitude,
    };
}
