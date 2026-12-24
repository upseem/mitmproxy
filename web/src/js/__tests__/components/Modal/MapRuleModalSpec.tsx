import * as React from "react";
import MapRuleModal, {
    openMapRule,
} from "../../../components/Modal/MapRuleModal";
import { fireEvent, render, screen, waitFor } from "../../test-utils";
import fetchMock, { enableFetchMocks } from "jest-fetch-mock";

enableFetchMocks();

test("requires a match URL and destination", () => {
    openMapRule("local", "");
    render(<MapRuleModal />);
    fireEvent.click(screen.getByRole("button", { name: "添加规则" }));
    expect(screen.getByText("请填写匹配网址和目标")).toBeVisible();
});

test("adds a map remote rule from the modal", async () => {
    fetchMock.mockResponse("{}");
    openMapRule("remote", "https://example.com/api");
    render(<MapRuleModal />);

    fireEvent.click(screen.getByRole("button", { name: "Map Remote" }));
    fireEvent.change(
        screen.getByPlaceholderText("https://staging.example.com/app.js"),
        {
            target: { value: "https://staging.example.com/api" },
        },
    );
    fireEvent.click(screen.getByRole("button", { name: "添加规则" }));

    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./options",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({
                    map_remote: [
                        "|https://example\\.com/api|https://staging.example.com/api",
                    ],
                }),
            }),
        ),
    );
});

test("adds a map local rule from the modal", async () => {
    fetchMock.mockResponse("{}");
    openMapRule("local", "https://example.com/app.js");
    render(<MapRuleModal />);

    expect(
        screen.getByDisplayValue("https://example.com/app.js"),
    ).toBeVisible();
    fireEvent.change(screen.getByPlaceholderText("/tmp/app.js"), {
        target: { value: "/tmp/app.js" },
    });
    fireEvent.click(screen.getByRole("button", { name: "添加规则" }));

    await waitFor(() =>
        expect(fetchMock).toHaveBeenCalledWith(
            "./options",
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify({
                    map_local: ["|https://example\\.com/app\\.js|/tmp/app.js"],
                }),
            }),
        ),
    );
});
