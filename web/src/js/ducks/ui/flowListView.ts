import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";

export type FlowListMode = "sequence" | "structure";

export type FlowListViewState = {
    mode: FlowListMode;
    focusedHost: string | null;
};

export const initialState: FlowListViewState = {
    mode: "sequence",
    focusedHost: null,
};

const flowListViewSlice = createSlice({
    name: "ui/flowListView",
    initialState,
    reducers: {
        setFlowListMode(state, action: PayloadAction<FlowListMode>) {
            state.mode = action.payload;
        },
        setFocusedHost(state, action: PayloadAction<string | null>) {
            state.focusedHost = action.payload;
        },
    },
});

const { actions, reducer } = flowListViewSlice;
export const { setFlowListMode, setFocusedHost } = actions;
export default reducer;
