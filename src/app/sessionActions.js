import { createAction } from "@reduxjs/toolkit";

/**
 
 * (itinerary and booking) can reset via extraReducers without circular imports.
 */
export const sessionEnded = createAction("session/ended");
