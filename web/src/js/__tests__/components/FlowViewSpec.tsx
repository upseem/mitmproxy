import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "../test-utils";
import FlowView from "../../components/FlowView";
import * as flowActions from "../../ducks/flows";
import fetchMock, { enableFetchMocks } from "jest-fetch-mock";

enableFetchMocks();

test("FlowView", async () => {
    fetchMock.mockReject(new Error("backend missing"));

    const { asFragment, getByTestId, store } = render(<FlowView />);
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Response"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("WebSocket"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Connection"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Timing"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Comment"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Error"));
    expect(asFragment()).toMatchSnapshot();

    act(() =>
        store.dispatch(flowActions.select([store.getState().flows.list[2]])),
    );

    fireEvent.click(screen.getByText("Stream Data"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Error"));
    expect(asFragment()).toMatchSnapshot();

    act(() =>
        store.dispatch(flowActions.select([store.getState().flows.list[3]])),
    );

    fireEvent.click(screen.getByText("Request"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Response"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Error"));
    expect(asFragment()).toMatchSnapshot();

    act(() =>
        store.dispatch(flowActions.select([store.getState().flows.list[4]])),
    );

    fireEvent.click(screen.getByText("Datagrams"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(screen.getByText("Error"));
    expect(asFragment()).toMatchSnapshot();

    fireEvent.click(getByTestId("close-button-id"));
    expect(store.getState().flows.selected).toEqual([]);
});

test("shows resume and abort actions for an intercepted flow", async () => {
    fetchMock.mockResponse(
        JSON.stringify({
            text: "body",
            view_name: "raw",
            syntax_highlight: "none",
            description: "",
        }),
    );
    const { store } = render(<FlowView />);
    act(() =>
        store.dispatch(flowActions.select([store.getState().flows.list[0]])),
    );

    expect(screen.getByText(/已拦截/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "放行" }));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            `./flows/${store.getState().flows.list[0].id}/resume`,
            expect.objectContaining({ method: "POST" }),
        ),
    );

    fireEvent.click(screen.getByRole("button", { name: "中止" }));
    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            `./flows/${store.getState().flows.list[0].id}/kill`,
            expect.objectContaining({ method: "POST" }),
        ),
    );
});
