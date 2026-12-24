import reducer, {
    parseResourceTypeFilter,
    selectResourceType,
    selectVisibleFlowIndex,
    selectVisibleFlows,
    setResourceTypeFilter,
} from "../../../ducks/ui/resourceTypeFilter";
import { testState } from "../tutils";
import { THTTPFlow } from "../_tflow";
import type { HTTPFlow } from "../../../flow";

test("resource type filter reducer", () => {
    expect(
        reducer(undefined, setResourceTypeFilter(["css", "css", "js"])),
    ).toEqual({ categories: ["css", "js"] });

    expect(
        reducer(
            undefined,
            selectResourceType({ category: "css", additive: false }),
        ),
    ).toEqual({ categories: ["css"] });

    expect(
        reducer(
            { categories: ["css"] },
            selectResourceType({ category: "js", additive: true }),
        ),
    ).toEqual({ categories: ["css", "js"] });

    expect(
        reducer(
            { categories: ["css", "js"] },
            selectResourceType({ category: "css", additive: true }),
        ),
    ).toEqual({ categories: ["js"] });

    expect(
        reducer(
            { categories: ["css"] },
            selectResourceType({ category: "all", additive: false }),
        ),
    ).toEqual({ categories: [] });
});

test("parseResourceTypeFilter ignores unknown values", () => {
    expect(parseResourceTypeFilter("css,nope,js")).toEqual(["css", "js"]);
});

test("selectVisibleFlows filters the current search view", () => {
    const cssFlow: HTTPFlow = THTTPFlow();
    cssFlow.id = "css";
    cssFlow.websocket = undefined;
    cssFlow.response!.headers = [["Content-Type", "text/css"]];

    const state = {
        ...testState,
        flows: {
            ...testState.flows,
            view: [cssFlow, testState.flows.view[1]],
        },
        ui: {
            ...testState.ui,
            resourceTypeFilter: { categories: ["css" as const] },
        },
    };

    expect(selectVisibleFlows(state).map((flow) => flow.id)).toEqual(["css"]);
    expect(selectVisibleFlowIndex(state).get("css")).toEqual(0);
    expect(selectVisibleFlows(state)).toBe(selectVisibleFlows(state));
});
