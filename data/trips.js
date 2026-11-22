// Sample camping trips shared by the Home and My Trips screens.
// Each trip points to a destination by id instead of repeating its name,
// so trip cards always show (and navigate with) the correct location data.
// Dates use the "YYYY-MM-DD" format; status is worked out from the dates.

import { getDestinationById } from "./destinations";

export const trips = [
    {
        id: "1",
        title: "Weekend in Algonquin",
        destinationId: "algonquin",
        startDate: "2027-06-12",
        endDate: "2027-06-14",
    },
    {
        id: "2",
        title: "Mountain Adventure",
        destinationId: "banff",
        startDate: "2027-07-20",
        endDate: "2027-07-25",
    },
    {
        id: "3",
        title: "Summer Camping",
        destinationId: "bruce-peninsula",
        startDate: "2026-08-05",
        endDate: "2026-08-08",
    },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Parse "YYYY-MM-DD" as a local date (avoids an off-by-one-day timezone shift).
function parseDate(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// A trip is "Upcoming" until its last day has passed.
export function getTripStatus(trip, today = new Date()) {
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return parseDate(trip.endDate) < startOfToday ? "Past" : "Upcoming";
}

// "2027-06-12" + "2027-06-14" -> "Jun 12 – Jun 14, 2027"
export function formatTripDates(trip) {
    const start = parseDate(trip.startDate);
    const end = parseDate(trip.endDate);
    const startText = `${MONTHS[start.getMonth()]} ${start.getDate()}`;
    const endText = `${MONTHS[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;

    if (start.getFullYear() !== end.getFullYear()) {
        return `${startText}, ${start.getFullYear()} – ${endText}`;
    }

    return `${startText} – ${endText}`;
}

// Trips with their destination object attached, sorted by start date.
export function getTripsWithDestinations() {
    return trips
        .map((trip) => ({
            ...trip,
            destination: getDestinationById(trip.destinationId),
            status: getTripStatus(trip),
        }))
        .sort((a, b) => parseDate(a.startDate) - parseDate(b.startDate));
}
