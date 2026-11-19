/**
 * Storing a diagram from XML an agent supplies (the MCP's create_diagram and
 * the upload link), and the text that tells the agent what was stored.
 */
import {
    type SavedDiagram,
    saveDiagram,
    validDiagramXml,
} from "@/lib/agent-diagram"
import { listPages, pageModelXml } from "@/lib/diagram-pages"
import { danglingReferences } from "@/lib/diagram-references"
import { diagramsWithImages } from "@/lib/diagram-store"
import { restoreImageData } from "@/lib/embedded-images"

/**
 * A new diagram's picture references restored from the diagrams they came
 * from: an agent copies cells from one it read with get_diagram, whose id
 * the reference does not name, so the store's diagrams are the sources.
 */
function restoreFromAnyDiagram(xml: string): string {
    if (!xml.includes("embedded-image-")) return xml
    return restoreImageData(xml, ...diagramsWithImages())
}

/** References to missing ids on each page of a document */
function documentReferenceProblems(mxfile: string): string[] {
    const pages = listPages(mxfile)
    if (pages.length <= 1) {
        return danglingReferences(pageModelXml(mxfile, null))
    }
    return pages.flatMap((page) =>
        danglingReferences(pageModelXml(mxfile, page.id)).map(
            (problem) => `page "${page.name}": ${problem}`,
        ),
    )
}

/**
 * Validates, fixes and stores a new diagram. Throws, storing nothing, when a
 * reference names no cell.
 */
export function createDiagramFromXml(xml: string): SavedDiagram {
    const valid = validDiagramXml(restoreFromAnyDiagram(xml))
    const problems = documentReferenceProblems(valid.mxfile)
    if (problems.length) {
        throw new Error(
            `Nothing was stored. These references name no cell:\n${problems.map((p) => `- ${p}`).join("\n")}`,
        )
    }
    return saveDiagram(valid.mxfile, { notes: valid.fixes })
}

/** One short paragraph about a stored diagram, with its links */
export function describeSaved(saved: SavedDiagram, verb: string): string {
    const lines = [
        `${verb} diagram ${saved.id}: version ${saved.version}, revision ${saved.revision} (${saved.cellCount} cells).`,
    ]
    if (saved.keptUserVersion) {
        lines.push(
            `The user's browser edits it replaced are kept as version ${saved.keptUserVersion}.`,
        )
    }
    if (saved.notes?.length)
        lines.push(`Auto-fixes: ${saved.notes.join("; ")}.`)
    lines.push(...linkLines(saved))
    return lines.join("\n")
}

/** Where the diagram is opened and downloaded; none without APP_BASE_URL */
function linkLines(links: {
    viewUrl?: string
    pngUrl?: string
    svgUrl?: string
    drawioUrl?: string
}): string[] {
    const lines: string[] = []
    if (links.viewUrl) lines.push(`Open/edit in the browser: ${links.viewUrl}`)
    if (links.pngUrl) {
        lines.push(
            `PNG to download into a document: ${links.pngUrl} (2x; add ?scale=3 for sharper)`,
        )
    }
    if (links.svgUrl) lines.push(`SVG: ${links.svgUrl}`)
    if (links.drawioUrl) {
        lines.push(`Editable .drawio file: ${links.drawioUrl}`)
    }
    return lines
}
