import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
    fetchCollection,
    addToCollection,
    updateInCollection,
    deleteFromCollection,
} from "../../services/firestoreService";
import { validatePackingItem } from "../../utils/packingUtils";

const COLLECTION = "packingItems";

// READ – load the whole checklist from Firestore.
export const fetchPackingItems = createAsyncThunk(
    "packing/fetch",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchCollection(COLLECTION);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
    {
        condition: (_, { getState }) => getState().packing.status !== "loading",
    }
);

// CREATE – { name, category }. New items start unpacked.
export const addPackingItem = createAsyncThunk(
    "packing/add",
    async ({ name, category }, { getState, rejectWithValue }) => {
        const validationError = validatePackingItem(
            name,
            category,
            getState().packing.items
        );

        if (validationError) {
            return rejectWithValue(validationError);
        }

        try {
            return await addToCollection(COLLECTION, {
                name: name.trim(),
                category,
                packed: false,
                createdAt: Date.now(), // keeps new items in the order they were added
            });
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// UPDATE – flips an item's "packed" value. Takes the item id.
export const togglePackingItem = createAsyncThunk(
    "packing/toggle",
    async (id, { getState, rejectWithValue }) => {
        const item = getState().packing.items.find((packingItem) => packingItem.id === id);

        if (!item) {
            return rejectWithValue("That item no longer exists.");
        }

        const packed = !item.packed;

        try {
            await updateInCollection(COLLECTION, id, { packed });
            return { id, packed };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
    {
        // Ignore extra taps while the same item is still saving.
        condition: (id, { getState }) => !getState().packing.pendingIds.includes(id),
    }
);

// DELETE – takes the item id.
export const deletePackingItem = createAsyncThunk(
    "packing/delete",
    async (id, { rejectWithValue }) => {
        try {
            await deleteFromCollection(COLLECTION, id);
            return id;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
    {
        condition: (id, { getState }) => !getState().packing.pendingIds.includes(id),
    }
);

const initialState = {
    items: [],
    status: "idle", // status of loading the list
    error: null, // error from loading the list
    isAdding: false, // true while a new item is being saved
    pendingIds: [], // ids of items currently being toggled or deleted
};

function removePending(state, id) {
    state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
}

const packingSlice = createSlice({
    name: "packing",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchPackingItems.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchPackingItems.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.items = action.payload;
            })
            .addCase(fetchPackingItems.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload || "Couldn't load your packing list.";
            })

            // Add
            .addCase(addPackingItem.pending, (state) => {
                state.isAdding = true;
            })
            .addCase(addPackingItem.fulfilled, (state, action) => {
                state.isAdding = false;
                state.items.push(action.payload);
            })
            .addCase(addPackingItem.rejected, (state) => {
                state.isAdding = false;
            })

            // Toggle packed
            .addCase(togglePackingItem.pending, (state, action) => {
                state.pendingIds.push(action.meta.arg);
            })
            .addCase(togglePackingItem.fulfilled, (state, action) => {
                const item = state.items.find((packingItem) => packingItem.id === action.payload.id);

                if (item) {
                    item.packed = action.payload.packed;
                }

                removePending(state, action.payload.id);
            })
            .addCase(togglePackingItem.rejected, (state, action) => {
                removePending(state, action.meta.arg);
            })

            // Delete
            .addCase(deletePackingItem.pending, (state, action) => {
                state.pendingIds.push(action.meta.arg);
            })
            .addCase(deletePackingItem.fulfilled, (state, action) => {
                state.items = state.items.filter((item) => item.id !== action.payload);
                removePending(state, action.payload);
            })
            .addCase(deletePackingItem.rejected, (state, action) => {
                removePending(state, action.meta.arg);
            });
    },
});

export default packingSlice.reducer;
