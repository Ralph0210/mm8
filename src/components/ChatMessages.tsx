import { RefObject } from "react"
import { ChatMessage } from "./types"

interface ChatMessagesProps {
  messages: ChatMessage[]
  isLoading: boolean
  onHelpPromptClick: (prompt: string) => void
  onSuggestionClick: (suggestion: string) => void
  onRegenerateSuggestions?: () => void
  messagesEndRef: RefObject<HTMLDivElement | null>
}

export function ChatMessages({
  messages,
  isLoading,
  onHelpPromptClick,
  onSuggestionClick,
  onRegenerateSuggestions,
  messagesEndRef,
}: ChatMessagesProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div key={message.id}>
          {/* Only render message content if it's not a help-prompts message */}
          {message.type !== "help-prompts" && (
            <div
              className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs lg:max-w-md ${
                  message.type === "prompt" || message.type === "suggestions"
                    ? "px-0 py-0 bg-transparent"
                    : message.type === "confirm"
                      ? "px-4 py-3 rounded-lg bg-gray-100 text-gray-900 border border-gray-200"
                      : "px-4 py-2 rounded-lg " +
                        (message.type === "ai"
                          ? "bg-blue-600 text-white"
                          : message.type === "user"
                            ? "bg-gray-200 text-gray-800"
                            : "bg-gray-100 text-gray-800")
                }`}
              >
                {message.type === "confirm" ? (
                  <div className="flex items-start space-x-3">
                    <span className="material-icons text-gray-600 mt-0.5">
                      {message.icon || "check_circle"}
                    </span>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-gray-500">
                        {message.title}
                      </div>
                      <div className="text-sm text-gray-900">
                        {message.content}
                      </div>
                    </div>
                  </div>
                ) : message.type === "suggestions" && message.suggestions ? (
                  <div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {message.suggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          onClick={() => onSuggestionClick(sug)}
                          className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm border border-gray-200 hover:bg-gray-200 transition-colors"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                    {onRegenerateSuggestions && (
                      <button
                        onClick={onRegenerateSuggestions}
                        className="mt-3 inline-flex items-center text-xs text-gray-600 hover:text-gray-900"
                      >
                        <span className="material-icons text-gray-500 mr-1">
                          refresh
                        </span>
                        Regenerate suggestions
                      </button>
                    )}
                  </div>
                ) : (
                  <p
                    className={`text-sm ${
                      message.type === "prompt"
                        ? message.content.length > 30
                          ? "text-left text-gray-700"
                          : "text-left font-bold text-gray-900"
                        : ""
                    }`}
                  >
                    {message.content}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Help Prompts - rendered outside the message bubble */}
          {message.type === "help-prompts" &&
            message.helpPrompts &&
            message.helpPrompts.map((prompt, index) => (
              <div
                key={`help-${message.id}-${index}`}
                className="flex justify-start"
              >
                <button
                  onClick={() => onHelpPromptClick(prompt)}
                  className="flex items-center text-left text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-50 p-3 rounded-lg border border-gray-200 transition-colors"
                >
                  <span className="material-icons text-gray-500 mr-3 flex-shrink-0">
                    help_outline
                  </span>
                  <span className="flex-1">{prompt}</span>
                </button>
              </div>
            ))}
        </div>
      ))}
      {isLoading && (
        <div className="flex justify-start">
          <div className="bg-blue-600 text-white px-4 py-2 rounded-lg animate-pulse">
            <p className="text-sm">Assistant is thinking…</p>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}
