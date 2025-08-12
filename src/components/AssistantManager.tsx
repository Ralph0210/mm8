"use client"

import { useState, useEffect } from "react"
import { Assistant } from "@/lib/assistant"

export default function AssistantManager() {
  const [assistants, setAssistants] = useState<Assistant[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingAssistant, setEditingAssistant] = useState<Assistant | null>(
    null
  )
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    instructions: "",
    model: "gpt-4o-mini",
  })

  useEffect(() => {
    fetchAssistants()
  }, [])

  const fetchAssistants = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/assistants")
      if (response.ok) {
        const data = await response.json()
        setAssistants(data.assistants || [])
      }
    } catch (error) {
      console.error("Error fetching assistants:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!formData.name || !formData.instructions) return

    try {
      const response = await fetch("/api/assistants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        await fetchAssistants()
        setShowCreateForm(false)
        resetForm()
      }
    } catch (error) {
      console.error("Error creating assistant:", error)
    }
  }

  const handleUpdate = async () => {
    if (!editingAssistant || !formData.name || !formData.instructions) return

    try {
      const response = await fetch("/api/assistants", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingAssistant.id,
          ...formData,
        }),
      })

      if (response.ok) {
        await fetchAssistants()
        setEditingAssistant(null)
        resetForm()
      }
    } catch (error) {
      console.error("Error updating assistant:", error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this assistant?")) return

    try {
      const response = await fetch(`/api/assistants?id=${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchAssistants()
      }
    } catch (error) {
      console.error("Error deleting assistant:", error)
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      instructions: "",
      model: "gpt-4o-mini",
    })
  }

  const startEdit = (assistant: Assistant) => {
    setEditingAssistant(assistant)
    setFormData({
      name: assistant.name,
      description: assistant.description,
      instructions: assistant.instructions || "",
      model: assistant.model,
    })
  }

  const cancelEdit = () => {
    setEditingAssistant(null)
    resetForm()
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manage Assistants</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          Create New Assistant
        </button>
      </div>

      {/* Create/Edit Form */}
      {(showCreateForm || editingAssistant) && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingAssistant ? "Edit Assistant" : "Create New Assistant"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Assistant name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model
              </label>
              <select
                value={formData.model}
                onChange={(e) =>
                  setFormData({ ...formData, model: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="gpt-4o-mini">GPT-4o Mini</option>
                <option value="gpt-4o">GPT-4o</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Brief description"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instructions
              </label>
              <textarea
                value={formData.instructions}
                onChange={(e) =>
                  setFormData({ ...formData, instructions: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                placeholder="Detailed instructions for the assistant..."
              />
            </div>
          </div>
          <div className="flex justify-end space-x-3 mt-4">
            <button
              onClick={
                editingAssistant ? cancelEdit : () => setShowCreateForm(false)
              }
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={editingAssistant ? handleUpdate : handleCreate}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              {editingAssistant ? "Update" : "Create"}
            </button>
          </div>
        </div>
      )}

      {/* Assistants List */}
      <div className="bg-white rounded-lg shadow-md">
        {isLoading ? (
          <div className="p-6 text-center text-gray-500">
            Loading assistants...
          </div>
        ) : assistants.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No assistants found
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {assistants.map((assistant) => (
              <div key={assistant.id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {assistant.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {assistant.description || "No description"}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Model: {assistant.model}
                    </p>
                    {assistant.instructions && (
                      <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                        {assistant.instructions}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => startEdit(assistant)}
                      className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(assistant.id)}
                      className="px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
