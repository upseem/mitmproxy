import * as React from "react";
import ResourceTypeFilterBar from "../../components/ResourceTypeFilterBar";
import { fireEvent, render, screen } from "../test-utils";
import { TStore, testState } from "../ducks/tutils";
import { Tab } from "../../ducks/ui/tabs";
import { THTTPFlow } from "../ducks/_tflow";
import type { HTTPFlow } from "../../flow";

function flowListStore() {
    const cssFlow: HTTPFlow = THTTPFlow();
    cssFlow.id = "css-flow";
    cssFlow.websocket = undefined;
    cssFlow.response!.headers = [["Content-Type", "text/css"]];

    return TStore({
        ...testState,
        ui: {
            ...testState.ui,
            tabs: { current: Tab.FlowList },
        },
        flows: {
            ...testState.flows,
            view: [cssFlow, ...testState.flows.view],
            list: [cssFlow, ...testState.flows.list],
        },
    });
}

test("hides the resource type bar on the capture tab", () => {
    const { container } = render(<ResourceTypeFilterBar />);
    expect(container).toBeEmptyDOMElement();
});

test("filters the flow list by resource type", () => {
    const store = flowListStore();
    render(<ResourceTypeFilterBar />, { store });

    expect(
        screen.getByRole("toolbar", { name: "按资源类型过滤" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /CSS/ }));
    expect(store.getState().ui.resourceTypeFilter.categories).toEqual(["css"]);

    fireEvent.click(screen.getByRole("button", { name: /JS/ }), {
        ctrlKey: true,
    });
    expect(store.getState().ui.resourceTypeFilter.categories).toEqual([
        "css",
        "js",
    ]);

    fireEvent.click(screen.getByRole("button", { name: /全部/ }));
    expect(store.getState().ui.resourceTypeFilter.categories).toEqual([]);
});
