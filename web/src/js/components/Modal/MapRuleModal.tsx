import React, { useEffect, useState } from "react";
import ModalLayout from "./ModalLayout";
import { useAppDispatch, useAppSelector } from "../../ducks";
import { hideModal } from "../../ducks/ui/modal";
import { update as updateOptions } from "../../ducks/options";
import { mapLocalSpec, mapRemoteSpec } from "../../flow/mapRules";

type MapKind = "local" | "remote";

let mapRulePrefill: { kind: MapKind; url: string } | undefined;

export function openMapRule(kind: MapKind, url = "") {
    mapRulePrefill = { kind, url };
}

export default function MapRuleModal() {
    const dispatch = useAppDispatch();
    const mapLocal = useAppSelector((state) => state.options.map_local);
    const mapRemote = useAppSelector((state) => state.options.map_remote);
    const localError = useAppSelector(
        (state) => state.ui.optionsEditor.map_local?.error,
    );
    const remoteError = useAppSelector(
        (state) => state.ui.optionsEditor.map_remote?.error,
    );
    const [kind, setKind] = useState<MapKind>(mapRulePrefill?.kind ?? "local");
    const [url, setUrl] = useState(mapRulePrefill?.url ?? "");
    const [target, setTarget] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!mapRulePrefill) {
            return;
        }
        setKind(mapRulePrefill.kind);
        setUrl(mapRulePrefill.url);
        setTarget("");
        setError("");
    }, []);

    function addRule() {
        const from = url.trim();
        const destination = target.trim();
        if (!from || !destination) {
            setError("请填写匹配网址和目标");
            return;
        }
        setError("");
        try {
            if (kind === "local") {
                dispatch(
                    updateOptions("map_local", [
                        ...mapLocal,
                        mapLocalSpec(from, destination),
                    ]),
                );
            } else {
                dispatch(
                    updateOptions("map_remote", [
                        ...mapRemote,
                        mapRemoteSpec(from, destination),
                    ]),
                );
            }
            setTarget("");
        } catch (err) {
            setError(String(err));
        }
    }

    function removeRule(ruleKind: MapKind, spec: string) {
        setError("");
        if (ruleKind === "local") {
            dispatch(
                updateOptions(
                    "map_local",
                    mapLocal.filter((item) => item !== spec),
                ),
            );
        } else {
            dispatch(
                updateOptions(
                    "map_remote",
                    mapRemote.filter((item) => item !== spec),
                ),
            );
        }
    }

    const optionError = localError || remoteError;

    return (
        <ModalLayout>
            <div className="modal-header">
                <button
                    type="button"
                    className="close"
                    onClick={() => dispatch(hideModal())}
                >
                    ×
                </button>
                <h4>映射规则</h4>
            </div>
            <div className="modal-body map-rule-modal">
                <div className="map-rule-kind">
                    <button
                        type="button"
                        className={kind === "local" ? "active" : undefined}
                        onClick={() => setKind("local")}
                    >
                        Map Local
                    </button>
                    <button
                        type="button"
                        className={kind === "remote" ? "active" : undefined}
                        onClick={() => setKind("remote")}
                    >
                        Map Remote
                    </button>
                </div>
                <label>
                    匹配网址
                    <input
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder="https://example.com/app.js"
                    />
                </label>
                <label>
                    {kind === "local" ? "本地文件或目录" : "替换后的网址"}
                    <input
                        value={target}
                        onChange={(event) => setTarget(event.target.value)}
                        placeholder={
                            kind === "local"
                                ? "/tmp/app.js"
                                : "https://staging.example.com/app.js"
                        }
                    />
                </label>
                <p className="map-rule-help">
                    {kind === "local"
                        ? "之后匹配该网址的请求会直接返回本地文件。路径必须已经存在。"
                        : "之后匹配该网址的请求会改写到新的远程地址。"}
                </p>
                {(error || optionError) && (
                    <div className="text-danger">{error || optionError}</div>
                )}
                <h5>已启用的 Map Local</h5>
                <RuleList
                    rules={mapLocal}
                    empty="还没有 Map Local 规则"
                    onRemove={(spec) => removeRule("local", spec)}
                />
                <h5>已启用的 Map Remote</h5>
                <RuleList
                    rules={mapRemote}
                    empty="还没有 Map Remote 规则"
                    onRemove={(spec) => removeRule("remote", spec)}
                />
            </div>
            <div className="modal-footer">
                <button
                    type="button"
                    className="btn btn-default"
                    onClick={() => dispatch(hideModal())}
                >
                    关闭
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={addRule}
                >
                    添加规则
                </button>
            </div>
        </ModalLayout>
    );
}

function RuleList({
    rules,
    empty,
    onRemove,
}: {
    rules: string[];
    empty: string;
    onRemove: (spec: string) => void;
}) {
    if (rules.length === 0) {
        return <p className="map-rule-empty">{empty}</p>;
    }
    return (
        <ul className="map-rule-list">
            {rules.map((rule) => (
                <li key={rule}>
                    <code>{rule}</code>
                    <button
                        type="button"
                        className="btn btn-default btn-sm"
                        onClick={() => onRemove(rule)}
                    >
                        删除
                    </button>
                </li>
            ))}
        </ul>
    );
}
