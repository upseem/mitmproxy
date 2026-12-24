import * as React from "react";
import Splitter from "./common/Splitter";
import FlowTable from "./FlowTable";
import FlowView from "./FlowView";
import HostTree from "./HostTree";
import { useAppDispatch, useAppSelector } from "../ducks";
import CaptureSetup from "./Modes/CaptureSetup";
import Modes from "./Modes";
import { Tab } from "../ducks/ui/tabs";
import { select as selectFlows } from "../ducks/flows";

export default function MainView() {
    const dispatch = useAppDispatch();
    const hasOneFlowSelected = useAppSelector(
        (state) => state.flows.selected.length === 1,
    );
    const hasFlows = useAppSelector((state) => state.flows.list.length > 0);
    const currentTab = useAppSelector((state) => state.ui.tabs.current);
    const structureView = useAppSelector(
        (state) => state.ui.flowListView.mode === "structure",
    );
    const flowsById = useAppSelector((state) => state.flows.byId);
    const interceptedIds = useAppSelector((state) =>
        state.flows.list
            .filter((flow) => flow.intercepted)
            .map((flow) => flow.id)
            .join(","),
    );
    const flowsByIdRef = React.useRef(flowsById);
    const seenIntercepted = React.useRef<Set<string> | null>(null);
    flowsByIdRef.current = flowsById;

    React.useEffect(() => {
        const ids = interceptedIds ? interceptedIds.split(",") : [];
        if (seenIntercepted.current === null) {
            seenIntercepted.current = new Set(ids);
            return;
        }
        const freshId = ids.find((id) => !seenIntercepted.current?.has(id));
        seenIntercepted.current = new Set(ids);
        const flow = freshId ? flowsByIdRef.current.get(freshId) : undefined;
        if (flow) {
            dispatch(selectFlows([flow]));
        }
    }, [dispatch, interceptedIds]);

    return (
        <div className="main-view">
            {currentTab === Tab.Capture ? (
                <Modes />
            ) : (
                <>
                    {structureView && hasFlows && <HostTree />}
                    {hasFlows ? <FlowTable /> : <CaptureSetup />}
                    {hasOneFlowSelected && (
                        <>
                            <Splitter key="splitter" />
                            <FlowView key="flowDetails" />
                        </>
                    )}
                </>
            )}
        </div>
    );
}
