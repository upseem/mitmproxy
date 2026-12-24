import reducer, {
    setFlowListMode,
    setFocusedHost,
} from "../../../ducks/ui/flowListView";

test("flow list view reducer", () => {
    expect(reducer(undefined, setFlowListMode("structure"))).toEqual({
        mode: "structure",
        focusedHost: null,
    });
    expect(
        reducer(
            { mode: "structure", focusedHost: null },
            setFocusedHost("example.com"),
        ),
    ).toEqual({
        mode: "structure",
        focusedHost: "example.com",
    });
});
