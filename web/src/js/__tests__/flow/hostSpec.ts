import { THTTPFlow, TTCPFlow } from "../ducks/_tflow";
import {
    flowHost,
    groupFlowsByHost,
    hostFilter,
    urlInterceptFilter,
} from "../../flow/host";

test("groups flows by host and builds focus filters", () => {
    const http = THTTPFlow();
    const other = THTTPFlow();
    other.id = "other";
    other.request.pretty_host = "cdn.example";
    const tcp = TTCPFlow();

    expect(flowHost(http)).toBe("address");
    expect(flowHost(tcp)).toBe("address");
    expect(groupFlowsByHost([http, other, http, tcp])).toEqual([
        { host: "address", count: 3 },
        { host: "cdn.example", count: 1 },
    ]);
    expect(hostFilter(http)).toBe('~d "^address$"');
    expect(hostFilter(tcp)).toBe('"address"');
    expect(urlInterceptFilter("http://address:22/path")).toBe(
        '~u "^http://address:22/path$"',
    );
});
