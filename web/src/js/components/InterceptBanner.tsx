import React from "react";
import type { Flow } from "../flow";
import { useAppDispatch } from "../ducks";
import { kill, resume } from "../ducks/flows/_backend_actions";

export default function InterceptBanner({ flow }: { flow: Flow }) {
    const dispatch = useAppDispatch();
    if (!flow.intercepted) {
        return null;
    }

    const phase =
        flow.type === "http" && flow.response ? "响应已拦截" : "请求已拦截";

    return (
        <div className="intercept-banner" role="status">
            <span>
                {phase}
                。可以先修改内容，再放行或中止。
            </span>
            <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => dispatch(resume([flow]))}
            >
                放行
            </button>
            <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => dispatch(kill([flow]))}
            >
                中止
            </button>
        </div>
    );
}
