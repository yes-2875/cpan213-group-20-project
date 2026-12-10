import { createSlice } from "@reduxjs/toolkit";
import { destinations } from "../data/destinations";
import { trips } from "../data/trips";

const initialState = {
    destinations: destinations,
    favouriteLocations: [],
    selectedLocation: null,
    weather: null,
    trips: trips,
    packingItems: [],
};

const appSlice = createSlice({
    name: "campMate",
    initialState,
    reducers: {
        // Destinations
        setDestinations: (state, action) => {
            state.destinations = action.payload;
        },

        // Favourite locations
        setFavouriteLocations: (state, action) => {
            state.favouriteLocations = action.payload;
        },

        toggleFavouriteLocation: (state, action) => {
            const location = action.payload;

            const exists = state.favouriteLocations.some(
                (item) => item.id === location.id
            );

            if (exists) {
                state.favouriteLocations =
                    state.favouriteLocations.filter(
                        (item) => item.id !== location.id
                    );
            } else {
                state.favouriteLocations.push(location);
            }
        },

        // Selected location and weather
        setSelectedLocation: (state, action) => {
            state.selectedLocation = action.payload;
        },

        setWeather: (state, action) => {
            state.weather = action.payload;
        },

        // Trips
        setTrips: (state, action) => {
            state.trips = action.payload;
        },

        addTrip: (state, action) => {
            state.trips.push(action.payload);
        },

        updateTrip: (state, action) => {
            const index = state.trips.findIndex(
                (trip) => trip.id === action.payload.id
            );

            if (index !== -1) {
                state.trips[index] = action.payload;
            }
        },

        deleteTrip: (state, action) => {
            state.trips = state.trips.filter(
                (trip) => trip.id !== action.payload
            );
        },

        // Packing checklist
        setPackingItems: (state, action) => {
            state.packingItems = action.payload;
        },

        addPackingItem: (state, action) => {
            state.packingItems.push(action.payload);
        },

        togglePackingItem: (state, action) => {
            const item = state.packingItems.find(
                (item) => item.id === action.payload
            );

            if (item) {
                item.packed = !item.packed;
            }
        },

        deletePackingItem: (state, action) => {
            state.packingItems = state.packingItems.filter(
                (item) => item.id !== action.payload
            );
        },
    },
});

export const {
    setDestinations,
    setFavouriteLocations,
    toggleFavouriteLocation,
    setSelectedLocation,
    setWeather,
    setTrips,
    addTrip,
    updateTrip,
    deleteTrip,
    setPackingItems,
    addPackingItem,
    togglePackingItem,
    deletePackingItem,
} = appSlice.actions;

export default appSlice.reducer;