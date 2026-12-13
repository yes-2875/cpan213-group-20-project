# CampMate

CPAN 213 – Group 20 Project

## Application Description

CampMate is a mobile app for Android and iOS, built with React Native and Expo, that helps users plan and prepare for camping trips. Campers usually have to switch between several apps and websites to check the weather, organize travel plans and get their gear ready. CampMate brings these tasks together in one place: users can browse camping destinations, check current weather and a 7-day forecast for each one, keep track of their trips, and build a packing checklist.

## Application Features

- **Home dashboard:** Shows a welcome message, featured camping destinations and the user's next upcoming trips, with shortcuts to the other sections. Each upcoming trip has links to check its weather and to edit it.
- **Explore destinations:** Lets users browse and search camping locations by name or province. Each destination shows its live current temperature and conditions.
- **Weather details:** Shows current conditions for the selected destination (temperature, feels-like, wind, humidity and precipitation) and a 7-day forecast with highs and lows, chance of rain, precipitation and wind. It includes loading, error/retry and empty states, and you can pull down to refresh.
- **Packing checklist:** Lets users add camping equipment by category, mark items as packed and remove items they no longer need. The checklist is saved in Firebase Cloud Firestore.
- **My Trips:** Shows upcoming and past camping trips, worked out automatically from each trip's dates. Each trip card has a "Check weather" link (upcoming trips), an Edit button and a Delete button (with confirmation).
- **Plan and edit trips:** One form screen handles both adding and editing a trip: title, destination and start/end dates chosen with the native date picker. Each field is validated before saving (required fields, maximum title length, valid destination, end date not before start date), and leaving with unsaved changes asks for confirmation. Trips with past dates can be added and appear under Past trips.
- **Data and state:** Destinations (read-only), trips and packing items are stored in Firebase Cloud Firestore and managed with Redux Toolkit, using async thunks for loading, adding, updating and deleting data. Every screen shows loading, error (with retry) and empty states.
- **Navigation:** Uses a bottom tab navigator (Home, Explore, Packing, My Trips) nested inside a stack navigator, which also holds the Weather Details screen and the Plan/Edit Trip screen. Both receive their data as route parameters.


## Setup Instructions

### Prerequisites

- [Node.js](https://nodejs.org/) (current LTS release) and npm
- [Git](https://git-scm.com/)
- The **Expo Go** app on an Android or iOS device, or an Android emulator / iOS simulator

### Steps

1. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

4. Open the app:
   - **Physical device:** Scan the QR code shown in the terminal with Expo Go (Android) or the Camera app (iOS).

To add new packages, use `npx expo install <package>` instead of `npm install <package>` so the versions stay compatible with the project's Expo SDK.

## Data Source / API Used

### Open-Meteo Weather API

- **Website:** https://open-meteo.com/
- **Documentation:** https://open-meteo.com/en/docs
- **Endpoint:** `https://api.open-meteo.com/v1/forecast`
- **Data used:**
  - **Current conditions:** temperature, apparent temperature, relative humidity, precipitation, weather code, wind speed and day/night flag.
  - **Daily forecast (7 days):** weather code, maximum and minimum temperature, precipitation sum, maximum precipitation probability and maximum wind speed.
- **How it is used:** The app calls the API with `fetch()` using each destination's latitude and longitude. The Explore screen gets current conditions for all destinations in a single request, using comma-separated coordinates. All API code is in `services/weatherApi.js`, which handles request timeouts, network failures and API error responses, and converts WMO weather codes into readable labels and icons.
- **Units:** °C, km/h and mm (the API defaults). Times use each destination's local time zone (`timezone=auto`).

Open-Meteo is free for non-commercial use and needs no API key or account.

### Camping Destination and Trip Data

Destinations, trips and packing items are stored in Firebase Cloud Firestore, in the `destinations`, `trips` and `packingItems` collections. Destinations are read-only in the app. Each trip refers to its destination by `destinationId`, so all screens show the same location data. Trip dates are stored as `"YYYY-MM-DD"` strings. `data/seed.js` can be used to fill the collections with sample data.

## Required Configuration

### Weather API (Open-Meteo)

No configuration is needed. Open-Meteo needs no API key, and the app only needs an internet connection to load weather data.

## Technologies

React Native, JavaScript, Expo, React Navigation (native stack and bottom tabs), Expo UI (`@expo/ui` date picker), Open-Meteo API, Firebase Cloud Firestore, and Redux Toolkit / React Redux.
