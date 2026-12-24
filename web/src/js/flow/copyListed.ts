import type { Flow, HTTPFlow } from "../flow";
import { RequestUtils } from "./utils";
import { copy } from "./export";
import { copyToClipboard, fetchApi } from "../utils";

export async function copyText(text: string): Promise<void> {
    await copyToClipboard(Promise.resolve(text));
}

export function listedHttpFlows(flows: Flow[]): HTTPFlow[] {
    return flows.filter((flow): flow is HTTPFlow => flow.type === "http");
}

export async function copyListedUrls(flows: Flow[]): Promise<void> {
    const urls = listedHttpFlows(flows).map((flow) =>
        RequestUtils.pretty_url(flow.request),
    );
    await copyText(urls.join("\n"));
}

export async function copyListedFormat(
    flows: Flow[],
    format: string,
): Promise<void> {
    const parts: string[] = [];
    for (const flow of listedHttpFlows(flows)) {
        const formatted = await copy(flow, format, false);
        if (formatted) {
            parts.push(formatted);
        }
    }
    await copyText(parts.join("\n\n"));
}

export async function copyListedHar(flows: Flow[]): Promise<void> {
    const entries: unknown[] = [];
    for (const flow of listedHttpFlows(flows)) {
        entries.push(await harEntry(flow));
    }
    await copyText(
        JSON.stringify(
            {
                log: {
                    version: "1.2",
                    creator: { name: "mitmproxy", version: "web" },
                    entries,
                },
            },
            null,
            2,
        ),
    );
}

async function harEntry(flow: HTTPFlow) {
    const requestBody = await readContent(flow, "request");
    const responseBody = flow.response
        ? await readContent(flow, "response")
        : "";
    return {
        startedDateTime: new Date(
            flow.request.timestamp_start * 1000,
        ).toISOString(),
        request: {
            method: flow.request.method,
            url: RequestUtils.pretty_url(flow.request),
            httpVersion: flow.request.http_version,
            headers: flow.request.headers.map(([name, value]) => ({
                name,
                value,
            })),
            queryString: [],
            headersSize: -1,
            bodySize: flow.request.contentLength ?? 0,
            postData: requestBody
                ? {
                      mimeType:
                          headerValue(flow.request.headers, "content-type") ||
                          "",
                      text: requestBody,
                  }
                : undefined,
        },
        response: {
            status: flow.response?.status_code ?? 0,
            statusText: flow.response?.reason ?? "",
            httpVersion: flow.response?.http_version ?? "",
            headers: (flow.response?.headers ?? []).map(([name, value]) => ({
                name,
                value,
            })),
            cookies: [],
            content: {
                size: flow.response?.contentLength ?? 0,
                mimeType:
                    headerValue(flow.response?.headers ?? [], "content-type") ||
                    "",
                text: responseBody,
            },
            redirectURL: "",
            headersSize: -1,
            bodySize: flow.response?.contentLength ?? 0,
        },
        cache: {},
        timings: { send: 0, wait: 0, receive: 0 },
    };
}

async function readContent(
    flow: HTTPFlow,
    part: "request" | "response",
): Promise<string> {
    const response = await fetchApi(`./flows/${flow.id}/${part}/content.data`);
    if (!response.ok) {
        return "";
    }
    return await response.text();
}

function headerValue(
    headers: [string, string][],
    name: string,
): string | undefined {
    const found = headers.find(
        ([header]) => header.toLowerCase() === name.toLowerCase(),
    );
    return found?.[1];
}
