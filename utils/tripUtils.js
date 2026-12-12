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

// Date -> "YYYY-MM-DD" using the LOCAL calendar day. Don't use
// toISOString() here: it converts to UTC, which would save the next day
// for dates picked in the evening in Toronto.
export function toDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// "2027-06-12" -> "Jun 12, 2027" (or the fallback text for an empty value).
export function formatDisplayDate(isoDate, fallback = "Select date") {
    if (!isValidDateString(isoDate)) {
        return fallback;
    }

    const date = parseDate(isoDate);
    return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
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

// Checks every trip field and returns one message per field, e.g.
// { title: "", destinationId: "Please choose a destination.", ... }.
// An empty string means that field is valid. Used by the trip form to show
// errors under each input. `destinationIds` lists the allowed destinations.
export function getTripFieldErrors(trip, destinationIds = []) {
    const errors = { title: "", destinationId: "", startDate: "", endDate: "" };
    const title = (trip.title || "").trim();

    if (!title) {
        errors.title = "Please enter a trip title.";
    } else if (title.length > MAX_TRIP_TITLE_LENGTH) {
        errors.title = `Trip titles can be at most ${MAX_TRIP_TITLE_LENGTH} characters.`;
    }

    if (!trip.destinationId) {
        errors.destinationId = "Please choose a destination.";
    } else if (destinationIds.length > 0 && !destinationIds.includes(trip.destinationId)) {
        errors.destinationId = "Please choose a valid destination.";
    }

    if (!isValidDateString(trip.startDate)) {
        errors.startDate = "Please choose a start date.";
    }

    if (!isValidDateString(trip.endDate)) {
        errors.endDate = "Please choose an end date.";
    } else if (
        !errors.startDate &&
        parseDate(trip.endDate) < parseDate(trip.startDate)
    ) {
        errors.endDate = "The end date can't be before the start date.";
    }

    return errors;
}

export function hasTripErrors(errors) {
    return Object.values(errors).some((message) => message !== "");
}

// Checks trip data before it is saved to Firestore (used by the thunks).
// Returns the first error message, or an empty string when the trip is valid.
export function validateTrip(trip, destinationIds = []) {
    const errors = getTripFieldErrors(trip, destinationIds);
    return Object.values(errors).find((message) => message !== "") || "";
}
