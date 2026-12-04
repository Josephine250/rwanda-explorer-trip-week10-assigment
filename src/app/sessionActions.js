import { createAction } from "@reduxjs/toolkit";

/**
 * Dispatched when the user logs out via AuthContext so client slices
 * (itinerary and booking) can reset via extraReducers without circular imports.
 */
export const sessionEnded = createAction("session/ended");
