import React, { useMemo } from "react";
import classnames from "classnames";
import { useAppDispatch, useAppSelector } from "../ducks";
import { flowHost, groupFlowsByHost, hostFilter } from "../flow/host";
import { setFilter } from "../ducks/ui/filter";
import { setFocusedHost } from "../ducks/ui/flowListView";

export default function HostTree() {
    const dispatch = useAppDispatch();
    const flows = useAppSelector((state) => state.flows.list);
    const focusedHost = useAppSelector(
        (state) => state.ui.flowListView.focusedHost,
    );
    const groups = useMemo(() => groupFlowsByHost(flows), [flows]);

    function focusHost(host: string | null) {
        dispatch(setFocusedHost(host));
        if (!host) {
            dispatch(setFilter(""));
            return;
        }
        const sample = flows.find((flow) => flowHost(flow) === host);
        dispatch(setFilter(sample ? hostFilter(sample) : ""));
    }

    return (
        <aside className="host-tree" aria-label="按主机分组">
            <div className="host-tree-title">按主机分组</div>
            <button
                type="button"
                className={classnames("host-tree-item", {
                    active: focusedHost === null,
                })}
                onClick={() => focusHost(null)}
            >
                <span>全部主机</span>
                <span className="host-tree-count">{flows.length}</span>
            </button>
            {groups.map((group) => (
                <button
                    key={group.host}
                    type="button"
                    className={classnames("host-tree-item", {
                        active: focusedHost === group.host,
                    })}
                    title={group.host}
                    onClick={() => focusHost(group.host)}
                >
                    <span className="host-tree-name">{group.host}</span>
                    <span className="host-tree-count">{group.count}</span>
                </button>
            ))}
        </aside>
    );
}
