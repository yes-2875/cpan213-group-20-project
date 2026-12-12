import { configureStore } from "@reduxjs/toolkit";

import destinationsReducer from "./slices/destinationsSlice";
import tripsReducer from "./slices/tripsSlice";
import packingReducer from "./slices/packingSlice";

const store = configureStore({
    reducer: {
        destinations: destinationsReducer,
        trips: tripsReducer,
        packing: packingReducer,
    },
});

export default store;
