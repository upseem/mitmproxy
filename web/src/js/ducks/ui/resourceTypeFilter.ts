import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import type { Flow } from "../../flow";
import {
    flowMatchesResourceCategories,
    isResourceCategory,
    type ResourceCategory,
} from "../../flow/resourceCategory";

export interface ResourceTypeFilterState {
    categories: ResourceCategory[];
}

export const initialState: ResourceTypeFilterState = {
    categories: [],
};

const resourceTypeFilterSlice = createSlice({
    name: "ui/resourceTypeFilter",
    initialState,
    reducers: {
        setResourceTypeFilter(
            state,
            action: PayloadAction<ResourceCategory[]>,
        ) {
            state.categories = uniqueCategories(action.payload);
        },
        selectResourceType(
            state,
            action: PayloadAction<{
                category: ResourceCategory | "all";
                additive: boolean;
            }>,
        ) {
            const { category, additive } = action.payload;
            if (category === "all") {
                state.categories = [];
                return;
            }
            if (!additive) {
                state.categories = [category];
                return;
            }
            if (state.categories.includes(category)) {
                state.categories = state.categories.filter(
                    (item) => item !== category,
                );
            } else {
                state.categories = uniqueCategories([
                    ...state.categories,
                    category,
                ]);
            }
        },
    },
});

const { actions, reducer } = resourceTypeFilterSlice;
export const { setResourceTypeFilter, selectResourceType } = actions;
export default reducer;

export function parseResourceTypeFilter(value: string): ResourceCategory[] {
    return uniqueCategories(
        value
            .split(",")
            .map((item) => item.trim())
            .filter(isResourceCategory),
    );
}

type VisibleFlowState = {
    flows: { view: Flow[] };
    ui: { resourceTypeFilter: ResourceTypeFilterState };
};

let cachedView: Flow[] | undefined,
    cachedCategories: ResourceCategory[] | undefined,
    cachedVisible: Flow[] | undefined;

export function selectVisibleFlows(state: VisibleFlowState): Flow[] {
    const categories = state.ui.resourceTypeFilter.categories;
    if (categories.length === 0) {
        return state.flows.view;
    }
    if (
        cachedView === state.flows.view &&
        cachedCategories === categories &&
        cachedVisible
    ) {
        return cachedVisible;
    }
    cachedView = state.flows.view;
    cachedCategories = categories;
    cachedVisible = state.flows.view.filter((flow) =>
        flowMatchesResourceCategories(flow, categories),
    );
    return cachedVisible;
}

export function selectVisibleFlowIndex(
    state: VisibleFlowState,
): Map<string, number> {
    const view = selectVisibleFlows(state);
    return new Map(view.map((flow, index) => [flow.id, index]));
}

function uniqueCategories(
    categories: readonly ResourceCategory[],
): ResourceCategory[] {
    return [...new Set(categories)];
}
