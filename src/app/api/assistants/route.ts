import { NextRequest, NextResponse } from "next/server"
import {
  createAssistant,
  listAssistants,
  getAssistant,
  updateAssistant,
  deleteAssistant,
} from "@/lib/assistant"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (id) {
      const assistant = await getAssistant(id)
      return NextResponse.json(assistant)
    }

    const assistants = await listAssistants()
    return NextResponse.json({ assistants })
  } catch (error) {
    console.error("Error in assistants GET:", error)
    return NextResponse.json(
      { error: "Failed to retrieve assistants" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, instructions, model } = await request.json()

    if (!name || !instructions) {
      return NextResponse.json(
        { error: "Name and instructions are required" },
        { status: 400 }
      )
    }

    const assistant = await createAssistant(name, instructions, model)
    return NextResponse.json(assistant, { status: 201 })
  } catch (error) {
    console.error("Error in assistants POST:", error)
    return NextResponse.json(
      { error: "Failed to create assistant" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: "Assistant ID is required" },
        { status: 400 }
      )
    }

    const assistant = await updateAssistant(id, updates)
    return NextResponse.json(assistant)
  } catch (error) {
    console.error("Error in assistants PUT:", error)
    return NextResponse.json(
      { error: "Failed to update assistant" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Assistant ID is required" },
        { status: 400 }
      )
    }

    await deleteAssistant(id)
    return NextResponse.json({ message: "Assistant deleted successfully" })
  } catch (error) {
    console.error("Error in assistants DELETE:", error)
    return NextResponse.json(
      { error: "Failed to delete assistant" },
      { status: 500 }
    )
  }
}
