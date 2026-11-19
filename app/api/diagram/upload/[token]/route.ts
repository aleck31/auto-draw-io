import { createDiagramFromXml, describeSaved } from "@/lib/diagram-create"
import { isValidUploadToken } from "@/lib/upload-token"

export const runtime = "nodejs"

const MAX_BYTES = 1_000_000

/**
 * `POST /api/diagram/upload/<token>`: stores the request body (a .drawio file
 * or draw.io XML) as a new diagram, as create_diagram does. The token comes
 * from the MCP tool upload_diagram (lib/upload-token.ts). Answers with the
 * same text as create_diagram, as text/plain.
 */
export async function POST(
    req: Request,
    { params }: { params: Promise<{ token: string }> },
) {
    const { token } = await params
    if (!isValidUploadToken(token)) {
        return plain(
            "This upload link is invalid or has expired; call upload_diagram for a new one.",
            401,
        )
    }
    const xml = await req.text()
    if (!xml.trim())
        return plain("The request body is empty: send the file.", 400)
    if (Buffer.byteLength(xml) > MAX_BYTES) {
        return plain("The file is over 1 MB.", 413)
    }
    try {
        return plain(describeSaved(createDiagramFromXml(xml), "Uploaded"), 200)
    } catch (error) {
        return plain(
            error instanceof Error ? error.message : String(error),
            400,
        )
    }
}

function plain(body: string, status: number): Response {
    return new Response(`${body}\n`, {
        status,
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
        },
    })
}
