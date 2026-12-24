import { escapeRegex } from "./host";

const SEPARATORS = ["|", "#", ";", "!", "%"];

export function specSeparator(...parts: string[]): string {
    const separator = SEPARATORS.find((candidate) =>
        parts.every((part) => !part.includes(candidate)),
    );
    if (!separator) {
        throw new Error("规则内容包含了全部分隔符，无法保存");
    }
    return separator;
}

export function mapLocalSpec(url: string, localPath: string): string {
    const pattern = escapeRegex(url);
    const separator = specSeparator(pattern, localPath);
    return `${separator}${pattern}${separator}${localPath}`;
}

export function mapRemoteSpec(fromUrl: string, toUrl: string): string {
    const pattern = escapeRegex(fromUrl);
    const separator = specSeparator(pattern, toUrl);
    return `${separator}${pattern}${separator}${toUrl}`;
}
