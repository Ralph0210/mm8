interface PromptDisplayProps {
  question: string
  description: string
}

export function PromptDisplay({ question, description }: PromptDisplayProps) {
  return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-3">{question}</h1>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  )
}
