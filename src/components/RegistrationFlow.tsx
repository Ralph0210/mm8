"use client"

import { useState, useRef, useEffect } from "react"
import { ChatMessage } from "@/components/types"
import { useRegistrationFlow } from "@/components/hooks/useRegistrationFlow"
import { ChatMessages } from "@/components/ChatMessages"
import { ChatInput } from "@/components/ChatInput"
// import { PromptDisplay } from "./PromptDisplay"

export default function RegistrationFlow() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [currentPrompt, setCurrentPrompt] = useState({
    question: "What's your email or phone?",
    description: "This lets us verify your account and send important updates.",
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const {
    currentStep,
    handleMessage,
    addMessage,
    handleHelpPromptClick,
    regenerateUsernameSuggestions,
  } = useRegistrationFlow(setMessages, setCurrentPrompt)

  const scrollToTop = () => {
    const chatContainer = messagesEndRef.current?.parentElement?.parentElement
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight
    }
  }

  useEffect(() => {
    scrollToTop()
  }, [messages])

  // On first mount, inject the initial prompt and help bubble
  useEffect(() => {
    if (messages.length === 0) {
      addMessage("prompt", currentPrompt.question)
      addMessage("prompt", currentPrompt.description)
      addMessage("help-prompts", "", ["Why do you need my email or phone?"])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Show loading bubble while fetching help-prompt answers
  const onHelpPromptClick = async (prompt: string) => {
    setIsLoading(true)
    try {
      await handleHelpPromptClick(prompt)
    } finally {
      setIsLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userInput = inputMessage.trim()
    setInputMessage("")
    setIsLoading(true)

    // Add user message
    addMessage("user", userInput)

    // Handle the message and get response
    await handleMessage(userInput, currentStep)

    setIsLoading(false)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg max-w-md mx-auto h-[600px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-center p-4 border-b">
        <div className="text-blue-600 text-2xl font-bold">facebook</div>
      </div>

      {/* Step prompt injected into message stream by hook; no pinned header here */}

      {/* Chat Messages */}
      <ChatMessages
        messages={messages}
        isLoading={isLoading}
        onHelpPromptClick={onHelpPromptClick}
        onSuggestionClick={async (s) => {
          if (isLoading) return
          setIsLoading(true)
          addMessage("user", s)
          await handleMessage(s, currentStep)
          setIsLoading(false)
        }}
        onRegenerateSuggestions={regenerateUsernameSuggestions}
        messagesEndRef={messagesEndRef}
      />

      {/* Input Field */}
      <ChatInput
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        onSend={sendMessage}
        onKeyPress={handleKeyPress}
        isLoading={isLoading}
      />
    </div>
  )
}
