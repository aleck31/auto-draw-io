import { RenderUnavailableError, renderDiagramSvg } from "@/lib/diagram-render"
import { getDiagramAt } from "@/lib/diagram-store"

export const runtime = "nodejs"

/**
 * SVG of a stored diagram, as draw.io's own export makes it:
 * `GET /api/diagram/<id>/svg`. Like the PNG, the 128-bit id is the capability.
 *
 * `?v=<version>` exports an earlier version. The first page of the file is
 * exported; labels are HTML in foreignObject, as draw.io writes them.
 */
export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params
    const v = new URL(req.url).searchParams.get("v")
    const version = v && /^\d+$/.test(v) ? Number(v) : undefined

    if (!getDiagramAt(id, version)) {
        return Response.json(
            {
                error: "Diagram not found: diagrams expire 180 days after their last change.",
            },
            { status: 404 },
        )
    }
    try {
        const svg = await renderDiagramSvg(id, { version })
        return new Response(svg, {
            headers: {
                "Content-Type": "image/svg+xml; charset=utf-8",
                "Content-Disposition": `inline; filename="diagram-${id}${version === undefined ? "" : `-v${version}`}.svg"`,
                // A version never changes; the current one does
                "Cache-Control":
                    version === undefined
                        ? "private, no-store"
                        : "private, max-age=31536000, immutable",
            },
        })
    } catch (error) {
        console.error("[diagram svg]", error)
        const unavailable = error instanceof RenderUnavailableError
        return Response.json(
            {
                error: unavailable
                    ? "SVG export is not available on this server."
                    : "Exporting the diagram failed.",
            },
            { status: unavailable ? 503 : 500 },
        )
    }
}
