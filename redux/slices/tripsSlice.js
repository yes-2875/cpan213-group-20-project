import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
    fetchCollection,
    addToCollection,
    updateInCollection,
    deleteFromCollection,
} from "../../services/firestoreService";
import { validateTrip } from "../../utils/tripUtils";

const COLLECTION = "trips";

function getDestinationIds(state) {
    return state.destinations.items.map((destination) => destination.id);
}

// READ – load every trip from Firestore.
export const fetchTrips = createAsyncThunk(
    "trips/fetch",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchCollection(COLLECTION);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
    {
        condition: (_, { getState }) => getState().trips.status !== "loading",
    }
);

// CREATE – trip: { title, destinationId, startDate, endDate }
export const addTrip = createAsyncThunk(
    "trips/add",
    async (trip, { getState, rejectWithValue }) => {
        const validationError = validateTrip(trip, getDestinationIds(getState()));

        if (validationError) {
            return rejectWithValue(validationError);
        }

        try {
            return await addToCollection(COLLECTION, {
                title: trip.title.trim(),
                destinationId: trip.destinationId,
                startDate: trip.startDate,
                endDate: trip.endDate,
                createdAt: Date.now(),
            });
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// UPDATE – { id, changes } where changes holds the fields to update.
export const updateTrip = createAsyncThunk(
    "trips/update",
    async ({ id, changes }, { getState, rejectWithValue }) => {
        const state = getState();
        const existingTrip = state.trips.items.find((trip) => trip.id === id);

        if (!existingTrip) {
            return rejectWithValue("That trip no longer exists.");
        }

        // Validate the trip as it will look after the update.
        const validationError = validateTrip(
            { ...existingTrip, ...changes },
            getDestinationIds(state)
        );

        if (validationError) {
            return rejectWithValue(validationError);
        }

        const cleanChanges = { ...changes, updatedAt: Date.now() };
        if (typeof cleanChanges.title === "string") {
            cleanChanges.title = cleanChanges.title.trim();
        }

        try {
            await updateInCollection(COLLECTION, id, cleanChanges);
            return { id, changes: cleanChanges };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// DELETE – takes the trip id.
export const deleteTrip = createAsyncThunk(
    "trips/delete",
    async (id, { rejectWithValue }) => {
        try {
            await deleteFromCollection(COLLECTION, id);
            return id;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    items: [],
    status: "idle", // status of loading the list
    error: null, // error from loading the list
    isSaving: false, // true while a trip is being added or updated
    pendingIds: [], // ids of trips currently being updated or deleted
};

function removePending(state, id) {
    state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
}

const tripsSlice = createSlice({
    name: "trips",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchTrips.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchTrips.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.items = action.payload;
            })
            .addCase(fetchTrips.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload || "Couldn't load your trips.";
            })

            // Add
            .addCase(addTrip.pending, (state) => {
                state.isSaving = true;
            })
            .addCase(addTrip.fulfilled, (state, action) => {
                state.isSaving = false;
                state.items.push(action.payload);
            })
            .addCase(addTrip.rejected, (state) => {
                state.isSaving = false;
            })

            // Update
            .addCase(updateTrip.pending, (state, action) => {
                state.isSaving = true;
                state.pendingIds.push(action.meta.arg.id);
            })
            .addCase(updateTrip.fulfilled, (state, action) => {
                const { id, changes } = action.payload;
                const trip = state.items.find((item) => item.id === id);

                if (trip) {
                    Object.assign(trip, changes);
                }

                state.isSaving = false;
                removePending(state, id);
            })
            .addCase(updateTrip.rejected, (state, action) => {
                state.isSaving = false;
                removePending(state, action.meta.arg.id);
            })

            // Delete
            .addCase(deleteTrip.pending, (state, action) => {
                state.pendingIds.push(action.meta.arg);
            })
            .addCase(deleteTrip.fulfilled, (state, action) => {
                state.items = state.items.filter((trip) => trip.id !== action.payload);
                removePending(state, action.payload);
            })
            .addCase(deleteTrip.rejected, (state, action) => {
                removePending(state, action.meta.arg);
            });
    },
});

export default tripsSlice.reducer;
