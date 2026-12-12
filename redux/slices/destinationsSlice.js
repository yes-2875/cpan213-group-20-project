import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import { fetchCollection } from "../../services/firestoreService";

const COLLECTION = "destinations";

// Destinations are read-only in the app, so there is only a fetch thunk.
export const fetchDestinations = createAsyncThunk(
    "destinations/fetch",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchCollection(COLLECTION);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
    {
        // Skip the request if one is already running.
        condition: (_, { getState }) => getState().destinations.status !== "loading",
    }
);

const initialState = {
    items: [],
    status: "idle", // "idle" | "loading" | "succeeded" | "failed"
    error: null,
};

const destinationsSlice = createSlice({
    name: "destinations",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchDestinations.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchDestinations.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.items = action.payload;
            })
            .addCase(fetchDestinations.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload || "Couldn't load destinations.";
            });
    },
});

export default destinationsSlice.reducer;
