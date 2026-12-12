// Memoized selectors shared by several screens.
// createSelector only recalculates when the input state changes, so
// screens don't rebuild these lists on every render.

import { createSelector } from "@reduxjs/toolkit";

import { getTripStatus } from "../utils/tripUtils";
import { PACKING_CATEGORIES } from "../utils/packingUtils";

export const selectDestinations = (state) => state.destinations.items;
export const selectTrips = (state) => state.trips.items;
export const selectPackingItems = (state) => state.packing.items;

export const selectFeaturedDestinations = createSelector(
    [selectDestinations],
    (destinations) => destinations.filter((destination) => destination.featured)
);

// Each trip with its destination object and Upcoming/Past status attached,
// sorted by start date. `destination` is null if the destination is missing.
export const selectTripsWithDestinations = createSelector(
    [selectTrips, selectDestinations],
    (trips, destinations) =>
        trips
            .map((trip) => ({
                ...trip,
                destination:
                    destinations.find((destination) => destination.id === trip.destinationId) ||
                    null,
                status: getTripStatus(trip),
            }))
            .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""))
);

export const selectUpcomingTrips = createSelector(
    [selectTripsWithDestinations],
    (trips) => trips.filter((trip) => trip.status === "Upcoming")
);

// { "Essentials": [...], "Clothing": [...], "Food & Drinks": [...] }
// Items keep the order they were added in (seeded items first, by id).
export const selectPackingItemsByCategory = createSelector(
    [selectPackingItems],
    (items) => {
        const sortedItems = [...items].sort(
            (a, b) =>
                (a.createdAt || 0) - (b.createdAt || 0) ||
                a.id.localeCompare(b.id, undefined, { numeric: true })
        );

        const groups = {};
        PACKING_CATEGORIES.forEach((category) => {
            groups[category] = sortedItems.filter((item) => item.category === category);
        });
        return groups;
    }
);
