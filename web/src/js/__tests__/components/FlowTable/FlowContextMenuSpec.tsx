import * as React from "react";
import FlowTable from "../../../components/FlowTable";
import { fireEvent, render, screen, waitFor } from "../../test-utils";
import fetchMock, { enableFetchMocks } from "jest-fetch-mock";
import { FilterName } from "../../../ducks/ui/filter";

enableFetchMocks();
import { TStore, testState } from "../../ducks/tutils";
import { Tab } from "../../../ducks/ui/tabs";

test("opens a copy and replay context menu from a flow row", async () => {
    const store = TStore({
        ...testState,
        ui: {
            ...testState.ui,
            tabs: { current: Tab.FlowList },
        },
    });
    render(<FlowTable />, { store });
    const row = screen.getByText("http://address:22/second").closest("tr");
    expect(row).toBeTruthy();
    fireEvent.contextMenu(row as Element, { clientX: 20, clientY: 30 });

    expect(screen.getByRole("menu")).toBeVisible();
    expect(screen.getByText("复制")).toBeVisible();
    expect(screen.getByText("只看这个主机")).toBeVisible();
    expect(screen.getByText("Map Local...")).toBeVisible();
    expect(screen.getByText("Map Remote...")).toBeVisible();
    expect(screen.getByText("在此网址设置断点")).toBeVisible();
    expect(screen.getByText("重新发送")).toBeVisible();
    expect(screen.getByText("修改并重新发送")).toBeVisible();

    fireEvent.mouseEnter(screen.getByText("复制").closest("li") as Element);
    expect(screen.getByText("以 cURL 格式复制")).toBeVisible();
    expect(screen.getByText("以 fetch 格式复制")).toBeVisible();
    expect(screen.getByText("以 HAR 格式复制列出的所有数据")).toBeVisible();
});

test("focuses a host and sets a breakpoint from the context menu", async () => {
    fetchMock.mockResponse("{}");
    const store = TStore({
        ...testState,
        ui: {
            ...testState.ui,
            tabs: { current: Tab.FlowList },
        },
    });
    render(<FlowTable />, { store });
    const row = screen.getByText("http://address:22/second").closest("tr");
    fireEvent.contextMenu(row as Element, { clientX: 20, clientY: 30 });

    fireEvent.click(screen.getByText("只看这个主机"));
    expect(store.getState().ui.filter[FilterName.Search]).toBe(
        '~d "^address$"',
    );
    expect(store.getState().ui.flowListView.focusedHost).toBe("address");

    fireEvent.contextMenu(row as Element, { clientX: 20, clientY: 30 });
    fireEvent.click(screen.getByText("在此网址设置断点"));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./options",
            expect.objectContaining({
                method: "PUT",
            }),
        ),
    );
});
