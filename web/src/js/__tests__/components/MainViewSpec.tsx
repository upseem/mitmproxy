import * as React from "react";
import MainView from "../../components/MainView";
import { act, render, screen, waitFor } from "../test-utils";
import { TStore, testState } from "../ducks/tutils";
import { Tab } from "../../ducks/ui/tabs";
import { FLOWS_UPDATE } from "../../ducks/flows";
import fetchMock, { enableFetchMocks } from "jest-fetch-mock";

enableFetchMocks();

test("shows the host tree in structure view and selects a newly intercepted flow", async () => {
    fetchMock.mockResponse(
        JSON.stringify({
            text: "body",
            view_name: "raw",
            syntax_highlight: "none",
            description: "",
        }),
    );
    const store = TStore({
        ...testState,
        ui: {
            ...testState.ui,
            tabs: { current: Tab.FlowList },
            flowListView: { mode: "structure", focusedHost: null },
        },
        flows: {
            ...testState.flows,
            list: testState.flows.list.map((flow) => ({
                ...flow,
                intercepted: false,
            })),
            view: testState.flows.view.map((flow) => ({
                ...flow,
                intercepted: false,
            })),
            byId: new Map(
                [...testState.flows.byId.entries()].map(([id, flow]) => [
                    id,
                    { ...flow, intercepted: false },
                ]),
            ),
            selected: [testState.flows.list[1]],
        },
    });
    render(<MainView />, { store });

    expect(screen.getByLabelText("按主机分组")).toBeVisible();

    const next = {
        ...store.getState().flows.list[0],
        intercepted: true,
    };
    act(() => {
        store.dispatch(
            FLOWS_UPDATE({
                flow: next,
                matching_filters: {},
            }),
        );
    });
    await waitFor(() =>
        expect(store.getState().flows.selected[0].id).toBe(next.id),
    );
});
