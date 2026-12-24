import React, { useMemo } from "react";
import classnames from "classnames";
import { useAppDispatch, useAppSelector } from "../ducks";
import { Tab } from "../ducks/ui/tabs";
import {
    selectResourceType,
    selectVisibleFlows,
} from "../ducks/ui/resourceTypeFilter";
import {
    getResourceCategory,
    RESOURCE_CATEGORIES,
    RESOURCE_CATEGORY_LABELS,
    type ResourceCategory,
} from "../flow/resourceCategory";
import { update as updateOptions } from "../ducks/options";
import { clear as clearFlows } from "../ducks/flows";
import { setFlowListMode } from "../ducks/ui/flowListView";
import { setActiveModal } from "../ducks/ui/modal";
import { openMapRule } from "./Modal/MapRuleModal";
import Icon from "./common/Icon";

export default function ResourceTypeFilterBar() {
    const dispatch = useAppDispatch();
    const currentTab = useAppSelector((state) => state.ui.tabs.current);
    const selected = useAppSelector(
        (state) => state.ui.resourceTypeFilter.categories,
    );
    const searchView = useAppSelector((state) => state.flows.view);
    const visibleCount = useAppSelector(
        (state) => selectVisibleFlows(state).length,
    );
    const recording = useAppSelector((state) => state.options.view_recording);
    const listMode = useAppSelector((state) => state.ui.flowListView.mode);
    const intercept = useAppSelector((state) => state.options.intercept);
    const interceptActive = useAppSelector(
        (state) => state.options.intercept_active,
    );
    const interceptedCount = useAppSelector(
        (state) => state.flows.list.filter((flow) => flow.intercepted).length,
    );

    const counts = useMemo(() => {
        const next: Record<ResourceCategory, number> = {
            xhr: 0,
            document: 0,
            css: 0,
            js: 0,
            font: 0,
            image: 0,
            media: 0,
            manifest: 0,
            socket: 0,
            wasm: 0,
            other: 0,
        };
        for (const flow of searchView) {
            next[getResourceCategory(flow)] += 1;
        }
        return next;
    }, [searchView]);

    if (currentTab === Tab.Capture) {
        return null;
    }

    const allActive = selected.length === 0;

    function onSelect(
        category: ResourceCategory | "all",
        event: React.MouseEvent<HTMLButtonElement>,
    ) {
        dispatch(
            selectResourceType({
                category,
                additive: event.metaKey || event.ctrlKey,
            }),
        );
    }

    return (
        <div
            className="resource-type-filter"
            role="toolbar"
            aria-label="按资源类型过滤"
        >
            <button
                type="button"
                className={classnames("resource-type-filter-action", {
                    recording,
                    paused: !recording,
                })}
                aria-pressed={recording}
                title={recording ? "暂停记录" : "继续记录"}
                onClick={() =>
                    dispatch(updateOptions("view_recording", !recording))
                }
            >
                <span className="resource-type-filter-record-dot" />
                {recording ? "记录中" : "已暂停"}
            </button>
            <button
                type="button"
                className="resource-type-filter-action"
                title="清空流量和事件日志"
                onClick={() => dispatch(clearFlows())}
            >
                <Icon name="closeCircle" size={14} />
                清空
            </button>
            <button
                type="button"
                className={classnames("resource-type-filter-action", {
                    active: listMode === "sequence",
                })}
                aria-pressed={listMode === "sequence"}
                title="按时间顺序查看"
                onClick={() => dispatch(setFlowListMode("sequence"))}
            >
                序列
            </button>
            <button
                type="button"
                className={classnames("resource-type-filter-action", {
                    active: listMode === "structure",
                })}
                aria-pressed={listMode === "structure"}
                title="按主机分组查看"
                onClick={() => dispatch(setFlowListMode("structure"))}
            >
                结构
            </button>
            <button
                type="button"
                className="resource-type-filter-action"
                title="管理 Map Local 和 Map Remote"
                onClick={() => {
                    openMapRule("local");
                    dispatch(setActiveModal("MapRuleModal"));
                }}
            >
                映射
            </button>
            <button
                type="button"
                className={classnames("resource-type-filter-action", {
                    active: Boolean(intercept) && interceptActive,
                    paused: Boolean(intercept) && !interceptActive,
                })}
                aria-pressed={Boolean(intercept) && interceptActive}
                title={
                    intercept
                        ? interceptActive
                            ? `断点已启用：${intercept}`
                            : `断点已暂停：${intercept}`
                        : "还没有断点。可在流量上右键设置。"
                }
                onClick={() => {
                    if (!intercept) {
                        return;
                    }
                    dispatch(
                        updateOptions("intercept_active", !interceptActive),
                    );
                }}
            >
                断点
                {interceptedCount > 0 && (
                    <span className="resource-type-filter-count">
                        {interceptedCount}
                    </span>
                )}
            </button>
            {intercept && (
                <button
                    type="button"
                    className="resource-type-filter-action"
                    title="清除全部断点"
                    onClick={() => dispatch(updateOptions("intercept", null))}
                >
                    清除断点
                </button>
            )}
            <button
                type="button"
                className={classnames("resource-type-filter-btn", {
                    active: allActive,
                })}
                aria-pressed={allActive}
                onClick={(event) => onSelect("all", event)}
            >
                全部
                <span className="resource-type-filter-count">
                    {searchView.length}
                </span>
            </button>
            {RESOURCE_CATEGORIES.map((category) => {
                const active = selected.includes(category);
                return (
                    <button
                        key={category}
                        type="button"
                        className={classnames("resource-type-filter-btn", {
                            active,
                        })}
                        aria-pressed={active}
                        title={`${RESOURCE_CATEGORY_LABELS[category]}（按住 Command 或 Ctrl 可多选）`}
                        onClick={(event) => onSelect(category, event)}
                    >
                        {RESOURCE_CATEGORY_LABELS[category]}
                        <span className="resource-type-filter-count">
                            {counts[category]}
                        </span>
                    </button>
                );
            })}
            <span className="resource-type-filter-status">
                {visibleCount} / {searchView.length}
            </span>
        </div>
    );
}
