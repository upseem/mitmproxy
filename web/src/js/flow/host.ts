import type { Flow } from "../flow";

export function flowHost(flow: Flow): string {
    switch (flow.type) {
        case "http":
            return flow.request.pretty_host || flow.request.host;
        case "dns":
            return flow.request.questions[0]?.name || "dns";
        case "tcp":
        case "udp":
            return (
                flow.server_conn?.address?.[0] ||
                flow.client_conn.peername[0] ||
                flow.type
            );
    }
}

export function quoteFilterValue(value: string): string {
    return JSON.stringify(value);
}

export function hostFilter(flow: Flow): string {
    const host = flowHost(flow);
    if (flow.type === "http" || flow.type === "dns") {
        return `~d ${quoteFilterValue(`^${escapeRegex(host)}$`)}`;
    }
    return quoteFilterValue(host);
}

export function urlInterceptFilter(url: string): string {
    return `~u ${quoteFilterValue(`^${escapeRegex(url)}$`)}`;
}

export function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type HostGroup = {
    host: string;
    count: number;
};

export function groupFlowsByHost(flows: Flow[]): HostGroup[] {
    const counts = new Map<string, number>();
    for (const flow of flows) {
        const host = flowHost(flow);
        counts.set(host, (counts.get(host) ?? 0) + 1);
    }
    return [...counts.entries()]
        .map(([host, count]) => ({ host, count }))
        .sort((a, b) => a.host.localeCompare(b.host));
}
