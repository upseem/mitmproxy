import {
    mapLocalSpec,
    mapRemoteSpec,
    specSeparator,
} from "../../flow/mapRules";

test("builds map local and map remote specs", () => {
    expect(mapLocalSpec("https://example.com/app.js", "/tmp/app.js")).toBe(
        "|https://example\\.com/app\\.js|/tmp/app.js",
    );
    expect(
        mapRemoteSpec(
            "https://example.com/api",
            "https://staging.example.com/api",
        ),
    ).toBe("|https://example\\.com/api|https://staging.example.com/api");
    expect(specSeparator("a|b", "/tmp/file")).toBe("#");
    expect(() => specSeparator("|", "#", ";", "!", "%")).toThrow(
        "规则内容包含了全部分隔符，无法保存",
    );
});
