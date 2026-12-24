import * as React from "react";
import ResourceTypeFilterBar from "../../components/ResourceTypeFilterBar";
import { fireEvent, render, screen, waitFor } from "../test-utils";
import { TStore, testState } from "../ducks/tutils";
import { Tab } from "../../ducks/ui/tabs";
import { THTTPFlow } from "../ducks/_tflow";
import type { HTTPFlow } from "../../flow";
import { enableFetchMocks } from "jest-fetch-mock";

enableFetchMocks();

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

test("pauses recording and clears flows from the toolbar", async () => {
    fetchMock.mockResponse("{}");
    const store = flowListStore();
    render(<ResourceTypeFilterBar />, { store });

    fireEvent.click(screen.getByRole("button", { name: /记录中/ }));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./options",
            expect.objectContaining({
                method: "PUT",
            }),
        ),
    );

    fireEvent.click(screen.getByRole("button", { name: /清空/ }));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./clear",
            expect.objectContaining({
                method: "POST",
            }),
        ),
    );
});

test("switches to the host structure view", () => {
    const store = flowListStore();
    render(<ResourceTypeFilterBar />, { store });

    fireEvent.click(screen.getByRole("button", { name: "结构" }));
    expect(store.getState().ui.flowListView.mode).toBe("structure");

    fireEvent.click(screen.getByRole("button", { name: "映射" }));
    expect(store.getState().ui.modal.activeModal).toBe("MapRuleModal");
});

test("toggles and clears breakpoints from the toolbar", async () => {
    fetchMock.mockResponse("{}");
    const store = TStore({
        ...testState,
        ui: {
            ...testState.ui,
            tabs: { current: Tab.FlowList },
        },
        options: {
            ...testState.options,
            intercept: '~u "^http://address:22/path$"',
            intercept_active: true,
        },
    });
    render(<ResourceTypeFilterBar />, { store });

    fireEvent.click(screen.getByTitle(/断点已启用/));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./options",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({ intercept_active: false }),
            }),
        ),
    );

    fireEvent.click(screen.getByRole("button", { name: "清除断点" }));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./options",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({ intercept: null }),
            }),
        ),
    );
});
