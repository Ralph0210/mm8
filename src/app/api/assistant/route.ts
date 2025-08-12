import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const { message, threadId, assistantId } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      )
    }

    // Use provided assistant ID or create a default one
    const assistant = assistantId || process.env.ASSISTANT_ID || "asst_default"

    let thread
    if (threadId) {
      // Use existing thread
      thread = await openai.beta.threads.retrieve(threadId)
    } else {
      // Create new thread
      thread = await openai.beta.threads.create()
    }

    // Add message to thread
    await openai.beta.threads.messages.create(thread.id, {
      role: "user",
      content: message,
    })

    // Run the assistant
    const run = await openai.beta.threads.runs.create(thread.id, {
      assistant_id: assistant,
    })

    // Wait for the run to complete
    let runStatus = await openai.beta.threads.runs.retrieve(run.id, {
      thread_id: thread.id,
    })

    while (
      runStatus.status === "in_progress" ||
      runStatus.status === "queued"
    ) {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      runStatus = await openai.beta.threads.runs.retrieve(run.id, {
        thread_id: thread.id,
      })
    }

    if (runStatus.status === "failed") {
      return NextResponse.json(
        { error: "Assistant run failed" },
        { status: 500 }
      )
    }

    // Get the assistant's response
    const messages = await openai.beta.threads.messages.list(thread.id)
    const lastMessage = messages.data[0] // Most recent message

    return NextResponse.json({
      response:
        lastMessage.content[0].type === "text"
          ? lastMessage.content[0].text.value
          : "No text response",
      threadId: thread.id,
      runId: run.id,
    })
  } catch (error) {
    console.error("Error in assistant API:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // List available assistants
    const assistants = await openai.beta.assistants.list()

    return NextResponse.json({
      assistants: assistants.data.map((assistant) => ({
        id: assistant.id,
        name: assistant.name,
        description: assistant.description,
        model: assistant.model,
      })),
    })
  } catch (error) {
    console.error("Error listing assistants:", error)
    return NextResponse.json(
      { error: "Failed to list assistants" },
      { status: 500 }
    )
  }
}
