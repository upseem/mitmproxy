import React, { useEffect, useState } from "react";
import ModalLayout from "./ModalLayout";
import { useAppDispatch, useAppSelector } from "../../ducks";
import { hideModal } from "../../ducks/ui/modal";
import { fetchApi } from "../../utils";
import { parseUrl, RequestUtils } from "../../flow/utils";
import type { HTTPFlow } from "../../flow";

let editResendFlowId: string | undefined;

export function openEditResend(flowId: string) {
    editResendFlowId = flowId;
}

export default function EditResendModal() {
    const dispatch = useAppDispatch();
    const flow = useAppSelector((state) =>
        editResendFlowId ? state.flows.byId.get(editResendFlowId) : undefined,
    );
    const [method, setMethod] = useState("GET");
    const [url, setUrl] = useState("");
    const [headers, setHeaders] = useState("");
    const [body, setBody] = useState("");
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (!flow || flow.type !== "http") {
            return;
        }
        setMethod(flow.request.method);
        setUrl(RequestUtils.pretty_url(flow.request));
        setHeaders(
            flow.request.headers
                .map(([name, value]) => `${name}: ${value}`)
                .join("\n"),
        );
        fetchApi(`./flows/${flow.id}/request/content.data`)
            .then((response) => (response.ok ? response.text() : ""))
            .then(setBody)
            .catch(() => setBody(""));
    }, [flow]);

    async function send() {
        if (!flow || flow.type !== "http") {
            return;
        }
        const parsed = parseUrl(url);
        if (!parsed?.host) {
            setError("网址无效");
            return;
        }
        setSending(true);
        setError("");
        try {
            const duplicated = await fetchApi(`/flows/${flow.id}/duplicate`, {
                method: "POST",
            });
            const newId = (await duplicated.text()).trim();
            const headerLines = headers
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => {
                    const index = line.indexOf(":");
                    if (index < 0) {
                        throw new Error(`请求头格式无效: ${line}`);
                    }
                    return [
                        line.slice(0, index).trim(),
                        line.slice(index + 1).trim(),
                    ];
                });
            const update = await fetchApi.put(`/flows/${newId}`, {
                request: {
                    method,
                    scheme: parsed.scheme,
                    host: parsed.host,
                    port: parsed.port,
                    path: parsed.path || "/",
                    headers: headerLines,
                    content: body,
                },
            });
            if (!update.ok) {
                throw new Error(await update.text());
            }
            const replayed = await fetchApi(`/flows/${newId}/replay`, {
                method: "POST",
            });
            if (!replayed.ok) {
                throw new Error(await replayed.text());
            }
            dispatch(hideModal());
        } catch (err) {
            setError(String(err));
        } finally {
            setSending(false);
        }
    }

    if (!flow || flow.type !== "http") {
        return null;
    }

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
                <h4>修改并重新发送</h4>
            </div>
            <div className="modal-body edit-resend-modal">
                <label>
                    方法
                    <input
                        value={method}
                        onChange={(event) => setMethod(event.target.value)}
                    />
                </label>
                <label>
                    网址
                    <input
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                    />
                </label>
                <label>
                    请求头
                    <textarea
                        rows={6}
                        value={headers}
                        onChange={(event) => setHeaders(event.target.value)}
                    />
                </label>
                <label>
                    请求体
                    <textarea
                        rows={6}
                        value={body}
                        onChange={(event) => setBody(event.target.value)}
                    />
                </label>
                {error && <div className="text-danger">{error}</div>}
            </div>
            <div className="modal-footer">
                <button
                    type="button"
                    className="btn btn-default"
                    onClick={() => dispatch(hideModal())}
                >
                    取消
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    disabled={sending}
                    onClick={send}
                >
                    发送
                </button>
            </div>
        </ModalLayout>
    );
}

export type EditResendFlow = HTTPFlow;
