import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import type { Flow } from "../../flow";
import { canReplay, RequestUtils } from "../../flow/utils";
import { copy } from "../../flow/export";
import {
    copyListedFormat,
    copyListedHar,
    copyListedUrls,
} from "../../flow/copyListed";
import { useAppDispatch, useAppSelector } from "../../ducks";
import { fetchApi } from "../../utils";
import { setActiveModal } from "../../ducks/ui/modal";
import { openEditResend } from "../Modal/EditResendModal";
import { openMapRule } from "../Modal/MapRuleModal";
import { flowHost, hostFilter, urlInterceptFilter } from "../../flow/host";
import { setFilter } from "../../ducks/ui/filter";
import { setFocusedHost } from "../../ducks/ui/flowListView";
import { addInterceptFilter, removeInterceptFilter } from "../../ducks/options";

type FlowContextMenuProps = {
    flow: Flow;
    listedFlows: Flow[];
    x: number;
    y: number;
    onClose: () => void;
};

export default function FlowContextMenu({
    flow,
    listedFlows,
    x,
    y,
    onClose,
}: FlowContextMenuProps) {
    const dispatch = useAppDispatch();
    const http = flow.type === "http";
    const intercept = useAppSelector((state) => state.options.intercept);
    const url =
        http && flow.type === "http"
            ? RequestUtils.pretty_url(flow.request)
            : "";
    const breakpoint = url ? urlInterceptFilter(url) : "";
    const breakpointActive = Boolean(
        breakpoint && intercept && intercept.includes(breakpoint),
    );

    useEffect(() => {
        const close = () => onClose();
        window.addEventListener("click", close);
        window.addEventListener("scroll", close, true);
        return () => {
            window.removeEventListener("click", close);
            window.removeEventListener("scroll", close, true);
        };
    }, [onClose]);

    function run(action: () => void) {
        action();
        onClose();
    }

    return createPortal(
        <ul
            className="dropdown-menu flow-context-menu"
            style={{ position: "fixed", left: x, top: y, display: "block" }}
            onClick={(event) => event.stopPropagation()}
            role="menu"
        >
            <li className="flow-context-submenu">
                <a href="#" onClick={(event) => event.preventDefault()}>
                    复制
                </a>
                <ul className="dropdown-menu">
                    <MenuAction
                        disabled={!http}
                        onClick={() => run(() => copy(flow, "url"))}
                    >
                        复制网址
                    </MenuAction>
                    <MenuAction
                        disabled={!http}
                        onClick={() => run(() => copy(flow, "curl"))}
                    >
                        以 cURL 格式复制
                    </MenuAction>
                    <MenuAction
                        disabled={!http}
                        onClick={() => run(() => copy(flow, "powershell"))}
                    >
                        以 PowerShell 格式复制
                    </MenuAction>
                    <MenuAction
                        disabled={!http}
                        onClick={() => run(() => copy(flow, "fetch"))}
                    >
                        以 fetch 格式复制
                    </MenuAction>
                    <MenuAction
                        disabled={!http}
                        onClick={() => run(() => copy(flow, "fetch_node"))}
                    >
                        以 fetch (Node.js) 格式复制
                    </MenuAction>
                    <MenuAction
                        disabled={
                            !http || flow.type !== "http" || !flow.response
                        }
                        onClick={() => run(() => copy(flow, "response_body"))}
                    >
                        复制响应
                    </MenuAction>
                    <MenuAction
                        disabled={!http}
                        onClick={() => run(() => copy(flow, "raw_request"))}
                    >
                        复制原始请求
                    </MenuAction>
                    <li role="separator" className="menu-divider" />
                    <MenuAction
                        onClick={() => run(() => copyListedUrls(listedFlows))}
                    >
                        复制所有列出的网址
                    </MenuAction>
                    <MenuAction
                        onClick={() =>
                            run(() => copyListedFormat(listedFlows, "curl"))
                        }
                    >
                        以 cURL 格式复制所有列出的项
                    </MenuAction>
                    <MenuAction
                        onClick={() =>
                            run(() =>
                                copyListedFormat(listedFlows, "powershell"),
                            )
                        }
                    >
                        以 PowerShell 格式复制所有列出的项
                    </MenuAction>
                    <MenuAction
                        onClick={() =>
                            run(() => copyListedFormat(listedFlows, "fetch"))
                        }
                    >
                        以 fetch 格式复制所有列出的项
                    </MenuAction>
                    <MenuAction
                        onClick={() => run(() => copyListedHar(listedFlows))}
                    >
                        以 HAR 格式复制列出的所有数据
                    </MenuAction>
                </ul>
            </li>
            <li role="separator" className="menu-divider" />
            <MenuAction
                onClick={() =>
                    run(() => {
                        dispatch(setFocusedHost(flowHost(flow)));
                        dispatch(setFilter(hostFilter(flow)));
                    })
                }
            >
                只看这个主机
            </MenuAction>
            <MenuAction
                onClick={() =>
                    run(() => {
                        dispatch(setFocusedHost(null));
                        dispatch(setFilter(""));
                    })
                }
            >
                显示全部主机
            </MenuAction>
            <MenuAction
                disabled={!http}
                onClick={() =>
                    run(() => {
                        openMapRule("local", url);
                        dispatch(setActiveModal("MapRuleModal"));
                    })
                }
            >
                Map Local...
            </MenuAction>
            <MenuAction
                disabled={!http}
                onClick={() =>
                    run(() => {
                        openMapRule("remote", url);
                        dispatch(setActiveModal("MapRuleModal"));
                    })
                }
            >
                Map Remote...
            </MenuAction>
            <MenuAction
                disabled={!http}
                onClick={() =>
                    run(() => {
                        if (breakpointActive) {
                            dispatch(removeInterceptFilter(breakpoint));
                        } else {
                            dispatch(addInterceptFilter(breakpoint));
                        }
                    })
                }
            >
                {breakpointActive ? "取消此网址断点" : "在此网址设置断点"}
            </MenuAction>
            <MenuAction
                disabled={!canReplay(flow)}
                onClick={() =>
                    run(() => {
                        void (async () => {
                            const duplicated = await fetchApi(
                                `/flows/${flow.id}/duplicate`,
                                { method: "POST" },
                            );
                            const newId = (await duplicated.text()).trim();
                            await fetchApi(`/flows/${newId}/replay`, {
                                method: "POST",
                            });
                        })();
                    })
                }
            >
                重新发送
            </MenuAction>
            <MenuAction
                disabled={!http}
                onClick={() =>
                    run(() => {
                        openEditResend(flow.id);
                        dispatch(setActiveModal("EditResendModal"));
                    })
                }
            >
                修改并重新发送
            </MenuAction>
        </ul>,
        document.body,
    );
}

function MenuAction({
    children,
    onClick,
    disabled,
}: {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
}) {
    return (
        <li className={disabled ? "disabled" : undefined}>
            <a
                href="#"
                onClick={(event) => {
                    event.preventDefault();
                    if (!disabled) {
                        onClick();
                    }
                }}
            >
                {children}
            </a>
        </li>
    );
}
