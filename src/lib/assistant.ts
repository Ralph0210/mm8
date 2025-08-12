import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface Assistant {
  id: string
  name: string
  description: string
  model: string
  instructions?: string
}

export async function createAssistant(
  name: string,
  instructions: string,
  model: string = "gpt-4o-mini"
): Promise<Assistant> {
  try {
    const assistant = await openai.beta.assistants.create({
      name,
      instructions,
      model,
    })

    return {
      id: assistant.id,
      name: assistant.name || name,
      description: assistant.description || "",
      model: assistant.model,
      instructions: assistant.instructions || instructions,
    }
  } catch (error) {
    console.error("Error creating assistant:", error)
    throw new Error("Failed to create assistant")
  }
}

export async function listAssistants(): Promise<Assistant[]> {
  try {
    const response = await openai.beta.assistants.list()
    return response.data.map((assistant) => ({
      id: assistant.id,
      name: assistant.name || "Unnamed Assistant",
      description: assistant.description || "",
      model: assistant.model,
      instructions: assistant.instructions || "",
    }))
  } catch (error) {
    console.error("Error listing assistants:", error)
    throw new Error("Failed to list assistants")
  }
}

export async function getAssistant(id: string): Promise<Assistant> {
  try {
    const assistant = await openai.beta.assistants.retrieve(id)
    return {
      id: assistant.id,
      name: assistant.name || "Unnamed Assistant",
      description: assistant.description || "",
      model: assistant.model,
      instructions: assistant.instructions || "",
    }
  } catch (error) {
    console.error("Error retrieving assistant:", error)
    throw new Error("Failed to retrieve assistant")
  }
}

export async function updateAssistant(
  id: string,
  updates: Partial<Pick<Assistant, "name" | "description" | "instructions">>
): Promise<Assistant> {
  try {
    const assistant = await openai.beta.assistants.update(id, updates)
    return {
      id: assistant.id,
      name: assistant.name || "Unnamed Assistant",
      description: assistant.description || "",
      model: assistant.model,
      instructions: assistant.instructions || "",
    }
  } catch (error) {
    console.error("Error updating assistant:", error)
    throw new Error("Failed to update assistant")
  }
}

export async function deleteAssistant(id: string): Promise<void> {
  try {
    await openai.beta.assistants.delete(id)
  } catch (error) {
    console.error("Error deleting assistant:", error)
    throw new Error("Failed to delete assistant")
  }
}
