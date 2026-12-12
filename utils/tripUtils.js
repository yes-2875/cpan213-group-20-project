// Helpers for trip data. Trip dates are stored in Firestore as
// "YYYY-MM-DD" strings; a trip's status is worked out from its dates.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const MAX_TRIP_TITLE_LENGTH = 50;

// Parse "YYYY-MM-DD" as a local date (avoids an off-by-one-day timezone shift).
export function parseDate(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// True only for real calendar dates in "YYYY-MM-DD" form (rejects "2027-02-30").
export function isValidDateString(value) {
    if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = parseDate(value);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
}

// A trip is "Upcoming" until its last day has passed.
export function getTripStatus(trip, today = new Date()) {
    if (!isValidDateString(trip.endDate)) {
        return "Upcoming";
    }

    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return parseDate(trip.endDate) < startOfToday ? "Past" : "Upcoming";
}

// "2027-06-12" + "2027-06-14" -> "Jun 12 – Jun 14, 2027"
export function formatTripDates(trip) {
    if (!isValidDateString(trip.startDate) || !isValidDateString(trip.endDate)) {
        return "Dates not set";
    }

    const start = parseDate(trip.startDate);
    const end = parseDate(trip.endDate);
    const startText = `${MONTHS[start.getMonth()]} ${start.getDate()}`;
    const endText = `${MONTHS[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;

    if (start.getFullYear() !== end.getFullYear()) {
        return `${startText}, ${start.getFullYear()} – ${endText}`;
    }

    return `${startText} – ${endText}`;
}

// Checks trip data before it is saved to Firestore.
// Returns an error message, or an empty string when the trip is valid.
// `destinationIds` is the list of destination ids the trip may point to.
export function validateTrip(trip, destinationIds = []) {
    const title = (trip.title || "").trim();

    if (!title) {
        return "Please enter a trip title.";
    }
    if (title.length > MAX_TRIP_TITLE_LENGTH) {
        return `Trip titles can be at most ${MAX_TRIP_TITLE_LENGTH} characters.`;
    }
    if (!trip.destinationId) {
        return "Please choose a destination.";
    }
    if (destinationIds.length > 0 && !destinationIds.includes(trip.destinationId)) {
        return "Please choose a valid destination.";
    }
    if (!isValidDateString(trip.startDate)) {
        return "Please enter a valid start date (YYYY-MM-DD).";
    }
    if (!isValidDateString(trip.endDate)) {
        return "Please enter a valid end date (YYYY-MM-DD).";
    }
    if (parseDate(trip.endDate) < parseDate(trip.startDate)) {
        return "The end date can't be before the start date.";
    }

    return "";
}
