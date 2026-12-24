import type { Flow, HTTPFlow, HTTPMessage } from "../flow";
import { MessageUtils } from "./utils";

export const RESOURCE_CATEGORIES = [
    "xhr",
    "document",
    "css",
    "js",
    "font",
    "image",
    "media",
    "manifest",
    "socket",
    "wasm",
    "other",
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
    xhr: "Fetch/XHR",
    document: "文档",
    css: "CSS",
    js: "JS",
    font: "字体",
    image: "图片",
    media: "媒体",
    manifest: "清单",
    socket: "套接字",
    wasm: "Wasm",
    other: "其他",
};

const FETCH_DEST_CATEGORY: Record<string, ResourceCategory> = {
    document: "document",
    iframe: "document",
    frame: "document",
    "nested-document": "document",
    style: "css",
    script: "js",
    worker: "js",
    sharedworker: "js",
    serviceworker: "js",
    audioworklet: "js",
    paintworklet: "js",
    font: "font",
    image: "image",
    audio: "media",
    video: "media",
    track: "media",
    manifest: "manifest",
    empty: "xhr",
    websocket: "socket",
};

const EXTENSION_CATEGORY: Record<string, ResourceCategory> = {
    html: "document",
    htm: "document",
    xhtml: "document",
    css: "css",
    js: "js",
    mjs: "js",
    cjs: "js",
    woff: "font",
    woff2: "font",
    ttf: "font",
    otf: "font",
    eot: "font",
    png: "image",
    jpg: "image",
    jpeg: "image",
    gif: "image",
    webp: "image",
    svg: "image",
    ico: "image",
    avif: "image",
    bmp: "image",
    mp3: "media",
    mp4: "media",
    webm: "media",
    wav: "media",
    ogg: "media",
    ogv: "media",
    m4a: "media",
    m4v: "media",
    mov: "media",
    webmanifest: "manifest",
    wasm: "wasm",
};

export function isResourceCategory(value: string): value is ResourceCategory {
    return (RESOURCE_CATEGORIES as readonly string[]).includes(value);
}

export function getResourceCategory(flow: Flow): ResourceCategory {
    if (flow.type !== "http") {
        return "socket";
    }
    if (flow.websocket) {
        return "socket";
    }
    return classifyHttpFlow(flow);
}

export function flowMatchesResourceCategories(
    flow: Flow,
    categories: readonly ResourceCategory[],
): boolean {
    if (categories.length === 0) {
        return true;
    }
    return categories.includes(getResourceCategory(flow));
}

function classifyHttpFlow(flow: HTTPFlow): ResourceCategory {
    const dest = headerValue(flow.request, /^Sec-Fetch-Dest$/i)?.toLowerCase();
    if (dest && dest in FETCH_DEST_CATEGORY) {
        return FETCH_DEST_CATEGORY[dest];
    }

    const contentType = responseOrRequestType(flow);
    if (
        contentType === "application/wasm" ||
        contentType === "application/manifest+json" ||
        contentType === "application/x-web-app-manifest+json"
    ) {
        return contentType === "application/wasm" ? "wasm" : "manifest";
    }

    if (isFetchOrXhr(flow)) {
        return "xhr";
    }

    const fromType = categoryFromContentType(contentType);
    if (fromType) {
        return fromType;
    }

    const fromPath = categoryFromPath(flow.request.path);
    if (fromPath) {
        return fromPath;
    }

    return "other";
}

function isFetchOrXhr(flow: HTTPFlow): boolean {
    const requestedWith = headerValue(flow.request, /^X-Requested-With$/i);
    if (requestedWith?.toLowerCase() === "xmlhttprequest") {
        return true;
    }

    const accept = headerValue(flow.request, /^Accept$/i)?.toLowerCase() ?? "";
    if (accept.includes("text/event-stream")) {
        return true;
    }

    const contentType = responseOrRequestType(flow);
    if (
        contentType === "text/event-stream" ||
        contentType === "application/json" ||
        contentType === "application/ld+json" ||
        (contentType.endsWith("+json") &&
            contentType !== "application/manifest+json") ||
        contentType === "application/xml" ||
        contentType === "text/xml" ||
        contentType === "application/graphql" ||
        contentType === "application/x-www-form-urlencoded" ||
        contentType === "multipart/form-data"
    ) {
        return true;
    }

    if (
        accept.includes("application/json") &&
        !accept.includes("text/html") &&
        !accept.includes("text/css")
    ) {
        return true;
    }

    return false;
}

function categoryFromContentType(
    contentType: string,
): ResourceCategory | undefined {
    if (!contentType) {
        return undefined;
    }
    if (
        contentType === "text/html" ||
        contentType === "application/xhtml+xml"
    ) {
        return "document";
    }
    if (contentType === "text/css") {
        return "css";
    }
    if (
        contentType.includes("javascript") ||
        contentType === "application/ecmascript" ||
        contentType === "text/ecmascript"
    ) {
        return "js";
    }
    if (contentType.startsWith("image/")) {
        return "image";
    }
    if (
        contentType.startsWith("font/") ||
        contentType.startsWith("application/font") ||
        contentType === "application/vnd.ms-fontobject"
    ) {
        return "font";
    }
    if (contentType.startsWith("audio/") || contentType.startsWith("video/")) {
        return "media";
    }
    return undefined;
}

function categoryFromPath(path: string): ResourceCategory | undefined {
    const pathname = path.split("?", 1)[0].split("#", 1)[0];
    const match = /\.([a-z0-9]+)$/i.exec(pathname);
    if (!match) {
        return undefined;
    }
    return EXTENSION_CATEGORY[match[1].toLowerCase()];
}

function responseOrRequestType(flow: HTTPFlow): string {
    const responseType = flow.response
        ? MessageUtils.getContentType(flow.response)
        : undefined;
    const requestType = MessageUtils.getContentType(flow.request);
    return (responseType || requestType || "").toLowerCase();
}

function headerValue(message: HTTPMessage, name: RegExp): string | undefined {
    return MessageUtils.get_first_header(message, name);
}
