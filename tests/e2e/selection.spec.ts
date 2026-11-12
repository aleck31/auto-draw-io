import { expect, test } from "@playwright/test"
import { withCanvasNotes } from "@/lib/canvas-note"

/** The cells selected on the canvas go with the next message */

test("the model is told which cells the user selected", () => {
    const [message] = withCanvasNotes(
        [
            {
                role: "user",
                parts: [{ type: "text", text: "make it red" }],
                metadata: {
                    canvas: { unchanged: true },
                    selectedCells: [
                        {
                            id: "web",
                            label: 'Web "edge"\nserver',
                            isEdge: false,
                        },
                        { id: "link", label: "", isEdge: true },
                    ],
                },
            },
        ],
        undefined,
    )
    const note = message.parts.at(-1)?.text as string
    expect(note).toContain('- id="web" (shape: Web  edge server)')
    expect(note).toContain('- id="link" (connector)')
    expect(note).toContain("edit_diagram")
})
