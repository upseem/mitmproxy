import * as React from "react";
import HostTree from "../../components/HostTree";
import { fireEvent, render, screen } from "../test-utils";
import { TStore, testState } from "../ducks/tutils";
import { FilterName } from "../../ducks/ui/filter";

test("focuses a host from the structure view", () => {
    const store = TStore(testState);
    render(<HostTree />, { store });

    expect(screen.getByText("全部主机")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /address/ }));

    expect(store.getState().ui.flowListView.focusedHost).toBe("address");
    expect(store.getState().ui.filter[FilterName.Search]).toBe(
        '~d "^address$"',
    );

    fireEvent.click(screen.getByRole("button", { name: /全部主机/ }));
    expect(store.getState().ui.flowListView.focusedHost).toBeNull();
    expect(store.getState().ui.filter[FilterName.Search]).toBe("");
});
