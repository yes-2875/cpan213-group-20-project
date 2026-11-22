// Camping destinations shared by the Home, Explore and My Trips screens.
// This is local sample data for now; it can later be replaced by a
// Firestore "destinations" collection with the same fields.

export const destinations = [
    {
        id: "algonquin",
        name: "Algonquin Provincial Park",
        province: "Ontario, Canada",
        description: "Beautiful forests, lakes and wildlife.",
        latitude: 45.8372,
        longitude: -78.3791,
        category: "Forest",
        featured: true,
    },
    {
        id: "banff",
        name: "Banff National Park",
        province: "Alberta, Canada",
        description: "Stunning mountains and turquoise lakes.",
        latitude: 51.4968,
        longitude: -115.9281,
        category: "Mountain",
        featured: true,
    },
    {
        id: "bruce-peninsula",
        name: "Bruce Peninsula National Park",
        province: "Ontario, Canada",
        description: "Clear water and beautiful hiking trails.",
        latitude: 45.2245,
        longitude: -81.5269,
        category: "Water",
        featured: true,
    },
    {
        id: "jasper",
        name: "Jasper National Park",
        province: "Alberta, Canada",
        description: "Explore wilderness and mountain scenery.",
        latitude: 52.8734,
        longitude: -117.9543,
        category: "Mountain",
        featured: false,
    },
];

export const featuredDestinations = destinations.filter(
    (destination) => destination.featured
);

export function getDestinationById(id) {
    return destinations.find((destination) => destination.id === id) || null;
}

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
