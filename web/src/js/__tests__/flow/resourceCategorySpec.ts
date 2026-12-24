import type { HTTPFlow } from "../../flow";
import {
    flowMatchesResourceCategories,
    getResourceCategory,
    isResourceCategory,
} from "../../flow/resourceCategory";
import { TDNSFlow, THTTPFlow, TTCPFlow, TUDPFlow } from "../ducks/_tflow";

function httpFlow({
    path = "/path",
    requestHeaders = [],
    responseHeaders = [],
    websocket = false,
}: {
    path?: string;
    requestHeaders?: [string, string][];
    responseHeaders?: [string, string][];
    websocket?: boolean;
} = {}): HTTPFlow {
    const flow: HTTPFlow = THTTPFlow();
    flow.websocket = websocket ? flow.websocket : undefined;
    flow.request.path = path;
    flow.request.headers = requestHeaders;
    if (flow.response) {
        flow.response.headers = responseHeaders;
    }
    return flow;
}

describe("getResourceCategory", () => {
    it("classifies sockets and non-HTTP flows", () => {
        expect(getResourceCategory(THTTPFlow())).toEqual("socket");
        expect(getResourceCategory(TTCPFlow())).toEqual("socket");
        expect(getResourceCategory(TUDPFlow())).toEqual("socket");
        expect(getResourceCategory(TDNSFlow())).toEqual("socket");
    });

    it("prefers Sec-Fetch-Dest over content type", () => {
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "script"]],
                    responseHeaders: [["Content-Type", "application/json"]],
                }),
            ),
        ).toEqual("js");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "empty"]],
                    responseHeaders: [["Content-Type", "text/css"]],
                }),
            ),
        ).toEqual("xhr");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "style"]],
                }),
            ),
        ).toEqual("css");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "document"]],
                }),
            ),
        ).toEqual("document");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "font"]],
                }),
            ),
        ).toEqual("font");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "image"]],
                }),
            ),
        ).toEqual("image");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "video"]],
                }),
            ),
        ).toEqual("media");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Sec-Fetch-Dest", "manifest"]],
                }),
            ),
        ).toEqual("manifest");
    });

    it("classifies Fetch/XHR from request and payload signals", () => {
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["X-Requested-With", "XMLHttpRequest"]],
                }),
            ),
        ).toEqual("xhr");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Accept", "application/json"]],
                }),
            ),
        ).toEqual("xhr");
        expect(
            getResourceCategory(
                httpFlow({
                    requestHeaders: [["Accept", "text/event-stream"]],
                }),
            ),
        ).toEqual("xhr");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "application/json"]],
                }),
            ),
        ).toEqual("xhr");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "text/event-stream"]],
                }),
            ),
        ).toEqual("xhr");
    });

    it("classifies by content type and URL extension", () => {
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "text/html"]],
                }),
            ),
        ).toEqual("document");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/xhtml+xml"],
                    ],
                }),
            ),
        ).toEqual("document");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/font-woff"],
                    ],
                }),
            ),
        ).toEqual("font");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "audio/mpeg"]],
                }),
            ),
        ).toEqual("media");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/ecmascript"],
                    ],
                }),
            ),
        ).toEqual("js");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/problem+json"],
                    ],
                }),
            ),
        ).toEqual("xhr");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "text/css"]],
                }),
            ),
        ).toEqual("css");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/javascript"],
                    ],
                }),
            ),
        ).toEqual("js");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "font/woff2"]],
                }),
            ),
        ).toEqual("font");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "image/png"]],
                }),
            ),
        ).toEqual("image");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "video/mp4"]],
                }),
            ),
        ).toEqual("media");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/manifest+json"],
                    ],
                }),
            ),
        ).toEqual("manifest");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [["Content-Type", "application/wasm"]],
                }),
            ),
        ).toEqual("wasm");
        expect(
            getResourceCategory(
                httpFlow({
                    path: "/app.js?v=1",
                }),
            ),
        ).toEqual("js");
        expect(
            getResourceCategory(
                httpFlow({
                    path: "/mod.wasm",
                }),
            ),
        ).toEqual("wasm");
        const pending = httpFlow({
            path: "/pending.css",
            requestHeaders: [["Content-Type", "text/css"]],
        });
        pending.response = undefined;
        expect(getResourceCategory(pending)).toEqual("css");
        expect(getResourceCategory(httpFlow())).toEqual("other");
        expect(
            getResourceCategory(
                httpFlow({
                    responseHeaders: [
                        ["Content-Type", "application/octet-stream"],
                    ],
                }),
            ),
        ).toEqual("other");
    });
});

describe("flowMatchesResourceCategories", () => {
    it("shows every flow when no category is selected", () => {
        expect(flowMatchesResourceCategories(THTTPFlow(), [])).toBe(true);
    });

    it("matches selected categories only", () => {
        expect(flowMatchesResourceCategories(THTTPFlow(), ["socket"])).toBe(
            true,
        );
        expect(flowMatchesResourceCategories(THTTPFlow(), ["css"])).toBe(false);
    });
});

describe("isResourceCategory", () => {
    it("accepts known categories", () => {
        expect(isResourceCategory("css")).toBe(true);
        expect(isResourceCategory("all")).toBe(false);
    });
});
