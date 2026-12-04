import { createAction } from "@reduxjs/toolkit";

/**
 // Action to signal that the user session has ended (e.g., due to logout or inactivity).
 * (itinerary and booking) can reset via extraReducers without circular imports.
 */
export const sessionEnded = createAction("session/ended");
