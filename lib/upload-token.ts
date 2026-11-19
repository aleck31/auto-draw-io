import { createHmac, timingSafeEqual } from "node:crypto"
import { appBaseUrl } from "@/lib/diagram-link"

/**
 * Upload links: an MCP call, which carries the access code, hands out a link
 * the agent then POSTs a file to without it. The token is the expiry signed
 * with the access code, so every instance accepts it and nothing is stored;
 * within its lifetime it can be used again. Without ACCESS_CODE writes are
 * open, as they are elsewhere.
 */

const LIFETIME_MS = 10 * 60 * 1000

function sign(expires: string): string {
    return createHmac("sha256", process.env.ACCESS_CODE || "")
        .update(`upload:${expires}`)
        .digest("base64url")
}

export function createUploadToken(now = Date.now()): string {
    const expires = (now + LIFETIME_MS).toString(36)
    return `${expires}.${sign(expires)}`
}

export function isValidUploadToken(token: string, now = Date.now()): boolean {
    const [expires, signature = ""] = token.split(".")
    if (!expires || !(parseInt(expires, 36) > now)) return false
    const expected = Buffer.from(sign(expires))
    const given = Buffer.from(signature)
    return given.length === expected.length && timingSafeEqual(given, expected)
}

/** A new upload link: `<base>/api/diagram/upload/<token>`; undefined without APP_BASE_URL */
export function buildUploadUrl(): string | undefined {
    const base = appBaseUrl()
    return base
        ? `${base}/api/diagram/upload/${createUploadToken()}`
        : undefined
}
