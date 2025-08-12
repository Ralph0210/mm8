import { useState } from "react"
import { ChatMessage, RegistrationStep } from "../types"

export function useRegistrationFlow(
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>,
  setCurrentPrompt: React.Dispatch<
    React.SetStateAction<{ question: string; description: string }>
  >
) {
  const [currentStep, setCurrentStepInternal] =
    useState<RegistrationStep>("email-phone")
  const [isHelpMode, setIsHelpMode] = useState(false)
  const [usernameRegenCount, setUsernameRegenCount] = useState(0)
  const [usernameRegenHelpShown, setUsernameRegenHelpShown] = useState(false)
  const [lastValidValues, setLastValidValues] = useState<
    Partial<Record<RegistrationStep, string>>
  >({})

  const addMessage = (
    type: "ai" | "user" | "help-prompts" | "prompt" | "confirm",
    content: string,
    helpPrompts?: string[]
  ) => {
    const newMessage: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      content,
      timestamp: new Date(),
      helpPrompts,
    }
    setMessages((prev) => [...prev, newMessage])
  }

  const isValidUsername = (candidate: string): boolean => {
    // 3-20 chars, letters/numbers/dot/underscore, no spaces, no leading/trailing dot/underscore
    const re = /^(?![._])[a-z0-9._]{3,20}(?<![._])$/
    return re.test(candidate)
  }

  const generateUsernameSuggestions = (): string[] => {
    const normalize = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
    const name = lastValidValues.name || "user"
    const tokens = normalize(name).match(/[a-z]+/g) || []
    const baseCore =
      tokens.length >= 2
        ? `${tokens[0]}${tokens[tokens.length - 1]}`
        : tokens[0] || "user"

    const makeCandidateSet = (core: string, seed: number) => [
      `${core}_${seed}`,
      `${core}.${seed}`,
      `${core}${seed}`,
    ]

    const unique: Set<string> = new Set()
    let attempts = 0
    while (unique.size < 3 && attempts < 50) {
      attempts += 1
      const suffix = Math.floor(100 + Math.random() * 900)
      for (const c of makeCandidateSet(baseCore, suffix)) {
        const candidate = c.toLowerCase()
        if (isValidUsername(candidate)) unique.add(candidate)
        if (unique.size === 3) break
      }
    }
    if (unique.size < 3) {
      // Fallback to generic valid usernames
      ;["user_123", "user.456", "user789"].forEach((c) => unique.add(c))
    }
    return Array.from(unique).slice(0, 3)
  }

  const regenerateUsernameSuggestions = () => {
    // Only track/show help for username step
    if (currentStep === "username") {
      setUsernameRegenCount((prev) => prev + 1)
    }

    const next = generateUsernameSuggestions()
    setMessages((prev) => {
      const updated = [...prev]
      for (let i = updated.length - 1; i >= 0; i -= 1) {
        if (updated[i].type === "suggestions") {
          updated[i] = { ...updated[i], suggestions: next }
          return updated
        }
      }
      // If no suggestions block exists, create one
      return [
        ...updated,
        {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          type: "suggestions",
          content: "",
          timestamp: new Date(),
          suggestions: next,
        },
      ]
    })

    // After more than 10 regenerations, surface a help prompt once
    setTimeout(() => {
      if (
        currentStep === "username" &&
        !usernameRegenHelpShown &&
        usernameRegenCount + 1 > 10
      ) {
        addMessage("help-prompts", "", ["What should my username look like?"])
        setUsernameRegenHelpShown(true)
      }
    }, 0)
  }

  const validateWithAssistant = async (
    input: string,
    step: RegistrationStep
  ) => {
    try {
      // Craft step-specific validation instructions
      const validationMessage =
        step === "name"
          ? `You are validating ONLY the user's full name. Input: "${input}". The name is VALID only if it contains at least two separate words (first and last name) using letters, spaces, hyphens, or apostrophes, with no numbers or emojis. Examples of VALID: "Alex Johnson", "Mary-Jane O'Neill". Examples of INVALID: "Alex", "A", "Alex123", "Alex!". If it is valid, reply EXACTLY with the single word: VALID. Do not add any other words and do NOT mention next steps. If it is invalid, reply with ONE concise sentence explaining what is wrong and how to fix it.`
          : step === "username"
            ? `You are validating ONLY the username. Input: "${input}". A username is VALID only if it meets ALL rules: 1) length 3 to 20 characters; 2) contains ONLY letters, numbers, dots, or underscores; 3) contains NO spaces; 4) does not start or end with dot/underscore. Examples of VALID: "alex_johnson", "mary.jane", "alex123". Examples of INVALID: "suggest some" (contains space), "ab" (too short), "alex-" (invalid character), "_alex" (starts with underscore), "alex." (ends with dot). If it is valid, reply EXACTLY with the single word: VALID. Do not add any other words and do NOT mention next steps. If it is invalid, reply with ONE concise sentence explaining what is wrong and how to fix it.`
            : `You are validating ONLY the ${step} value. Input: "${input}". If it is valid format, reply EXACTLY with the single word: VALID. Do not add any other words and do NOT mention next steps. If it is invalid, reply with ONE concise sentence explaining what is wrong and how to fix it. Prefer calling the registration_step_help_prompt function to craft the sentence.`

      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: validationMessage,
          assistantId: "asst_kDu9hssnSRXJjVzKW1axMQCG",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to validate with assistant")
      }

      const data = await response.json()

      // Treat strict 'valid' as success; otherwise assume invalid
      const responseText = String(data.response || "")
        .trim()
        .toLowerCase()
      const isValid = responseText === "valid"

      return { isValid, response: data.response }
    } catch (error) {
      console.error("Assistant validation failed:", error)
      return {
        isValid: false,
        response: "Validation failed. Please try again.",
      }
    }
  }

  const handleNextStep = () => {
    const stepOrder: RegistrationStep[] = [
      "email-phone",
      "age",
      "name",
      "username",
      "confirmation",
      "completion",
    ]
    const currentIndex = stepOrder.indexOf(currentStep)
    if (currentIndex < stepOrder.length - 1) {
      const nextStep = stepOrder[currentIndex + 1]
      setCurrentStepInternal(nextStep)
      return nextStep
    }
    return null
  }

  const getStepPrompt = (
    step: RegistrationStep
  ): { question: string; description: string } => {
    switch (step) {
      case "email-phone":
        return {
          question: "What's your email or phone?",
          description:
            "This lets us verify your account and send important updates.",
        }
      case "age":
        return {
          question: "How old are you?",
          description:
            "Facebook requires you to be at least 13. This helps keep the community safe.",
        }
      case "name":
        return {
          question: "What's your full name?",
          description:
            "This lets us know what to call you and helps personalize your experience.",
        }
      case "username":
        return {
          question: "Choose a username:",
          description: "This will be your unique identifier on Facebook.",
        }
      case "confirmation":
        return {
          question: "Enter the confirmation code:",
          description: "We've sent a 6-digit code to your email or phone.",
        }
      default:
        return { question: "", description: "" }
    }
  }

  const handleMessage = async (userInput: string, step: RegistrationStep) => {
    // Check if user is in help mode (asking questions, not providing data)
    if (isHelpMode || isHelpQuestion(userInput)) {
      setIsHelpMode(true)
      // Handle as conversation, not registration input
      await handleHelpConversation(userInput)
      return
    }

    // Validate with assistant for email-phone and name steps
    if (step === "email-phone" || step === "name") {
      const validation = await validateWithAssistant(userInput, step)
      if (!validation.isValid) {
        addMessage("ai", validation.response)
        // Let AI assistant decide which help prompt to show
        const aiHelpPrompt = await getAIHelpPrompt(userInput, step)
        addMessage("help-prompts", "", [aiHelpPrompt])
        return
      }
    } else {
      // Local validation for other steps
      let isValid = true
      let errorMessage = ""

      switch (step) {
        case "age":
          const age = parseInt(userInput)
          if (isNaN(age) || age < 13 || age > 120) {
            isValid = false
            errorMessage = `I see you entered '${userInput}' for your age. That doesn't seem quite right - you must be at least 13 years old to create a Facebook account, and ages are typically between 13 and 120. Could you please enter your actual age in years?`
          }
          break
        case "username":
          // Let the assistant validate username too for consistency
          {
            const validation = await validateWithAssistant(userInput, step)
            if (!validation.isValid) {
              addMessage("ai", validation.response)
              const aiHelpPrompt = await getAIHelpPrompt(userInput, step)
              addMessage("help-prompts", "", [aiHelpPrompt])
              return
            }
          }
          break
        case "confirmation":
          if (!/^\d{6}$/.test(userInput)) {
            isValid = false
            errorMessage = `I see you entered '${userInput}' for the confirmation code. The code should be exactly 6 digits (like 123456). Could you please check your email or phone and enter the 6-digit code?`
          }
          break
      }

      if (!isValid) {
        addMessage("ai", errorMessage)
        if (step === "age") {
          const prompt = getBestAgeHelpPrompt(userInput)
          addMessage("help-prompts", "", [prompt])
        }
        return
      }
    }

    // If validation passes, record value, add confirmation bubble and move to next step
    setLastValidValues((prev) => ({ ...prev, [step]: userInput }))
    const nextStep = handleNextStep()
    if (nextStep) {
      // If we've reached completion, output a summary of registration details
      if (nextStep === "completion") {
        const confirmMetaByStep: Record<
          RegistrationStep,
          { title: string; icon: string }
        > = {
          "email-phone": { title: "Email / Phone", icon: "alternate_email" },
          age: { title: "Age", icon: "cake" },
          name: { title: "Name", icon: "badge" },
          username: { title: "Username", icon: "person" },
          confirmation: { title: "Confirmation", icon: "password" },
          completion: { title: "", icon: "check_circle" },
        }

        const ordered: RegistrationStep[] = [
          "email-phone",
          "name",
          "age",
          "username",
          "confirmation",
        ]

        ordered.forEach((k) => {
          const v = lastValidValues[k]
          if (!v) return
          addMessage("confirm", String(v), undefined)
          setMessages((prev) => {
            const updated = [...prev]
            const last = updated[updated.length - 1]
            if (last && last.type === "confirm") {
              last.title = confirmMetaByStep[k].title
              last.icon = confirmMetaByStep[k].icon
            }
            return updated
          })
        })

        // Add final success note
        addMessage(
          "ai",
          "🎉 Congratulations! Your Facebook account details are confirmed."
        )
        return
      }
      // Add confirmation bubble for the value just validated
      const confirmMetaByStep: Record<
        RegistrationStep,
        { title: string; icon: string }
      > = {
        "email-phone": { title: "Email / Phone", icon: "alternate_email" },
        age: { title: "Age", icon: "cake" },
        name: { title: "Name", icon: "badge" },
        username: { title: "Username", icon: "person" },
        confirmation: { title: "Confirmation", icon: "password" },
        completion: { title: "", icon: "check_circle" },
      }
      const meta = confirmMetaByStep[step]
      if (meta && meta.title) {
        addMessage("confirm", userInput, undefined)
        // mutate last message with metadata by re-adding with enriched fields
        setMessages((prev) => {
          const updated = [...prev]
          const last = updated[updated.length - 1]
          if (last && last.type === "confirm") {
            last.title = meta.title
            last.icon = meta.icon
          }
          return updated
        })
      }

      const stepInfo = getStepPrompt(nextStep)
      if (stepInfo.question) {
        // Update the current prompt display
        setCurrentPrompt(stepInfo)
        // Also echo prompt into the stream as left-aligned transparent messages
        addMessage("prompt", stepInfo.question)
        addMessage("prompt", stepInfo.description)
        // Add help prompt for the new step
        if (nextStep === "age") {
          addMessage("help-prompts", "", ["Why do you need my age?"])
        } else if (nextStep === "name") {
          addMessage("help-prompts", "", [
            "What is my name supposed to look like?",
          ])
        } else if (nextStep === "username") {
          // Show one help prompt and suggestion chips
          addMessage("help-prompts", "", ["What should my username look like?"])
          const suggestions = generateUsernameSuggestions()
          setMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              type: "suggestions",
              content: "",
              timestamp: new Date(),
              suggestions,
            },
          ])
        } else if (nextStep === "confirmation") {
          addMessage("help-prompts", "", ["Where can I find the code?"])
        }
      }
    } else {
      // Registration complete
      addMessage(
        "ai",
        "🎉 Congratulations! Your Facebook account has been created successfully. Welcome to Facebook!"
      )
    }
  }

  const isHelpQuestion = (input: string): boolean => {
    const lowerInput = input.toLowerCase()
    const questionWords = [
      "what",
      "where",
      "when",
      "why",
      "how",
      "can",
      "could",
      "would",
      "should",
      "is",
      "are",
      "do",
      "does",
    ]
    const helpWords = [
      "help",
      "find",
      "look",
      "supposed",
      "need",
      "want",
      "tell",
      "explain",
      "understand",
    ]

    // Check if input starts with question words or contains help-related words
    return (
      questionWords.some((word) => lowerInput.startsWith(word)) ||
      helpWords.some((word) => lowerInput.includes(word)) ||
      lowerInput.includes("?")
    )
  }

  const handleHelpConversation = async (userInput: string) => {
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `User is asking for help: "${userInput}". Please provide a helpful answer using the registration_step_help_prompt function. Keep your response to exactly one sentence. If the user seems ready to continue with registration, ask them to provide their email or phone number.`,
          assistantId: "asst_kDu9hssnSRXJjVzKW1axMQCG",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response")
      }

      const data = await response.json()
      addMessage("ai", data.response)

      // Check if user seems ready to continue registration
      if (isReadyForRegistration(data.response)) {
        setIsHelpMode(false)
      }
    } catch (error) {
      console.error("Error in help conversation:", error)
      addMessage(
        "ai",
        "I'm sorry, I couldn't help with that. Please try asking your question again."
      )
    }
  }

  const isReadyForRegistration = (aiResponse: string): boolean => {
    const lowerResponse = aiResponse.toLowerCase()
    return (
      lowerResponse.includes("ready") ||
      lowerResponse.includes("continue") ||
      lowerResponse.includes("provide") ||
      lowerResponse.includes("enter")
    )
  }

  const getAIHelpPrompt = async (
    userInput: string,
    step?: RegistrationStep
  ): Promise<string> => {
    try {
      let message = ""
      if (step === "name") {
        message = `User entered "${userInput}" for name. Based on this input, choose the most relevant help prompt from these options and return ONLY the prompt text (no explanation): "What is my name supposed to look like?", "What will you use my name for?", "Why do I need to give you my name?"`
      } else if (step === "username") {
        message = `User entered "${userInput}" for username. Based on this input, choose the most relevant help prompt from these options and return ONLY the prompt text (no explanation): "What will you use my username for?", "What should my username look like?", "What do people normally use for their usernames?"`
      } else {
        message = `User entered "${userInput}" for email/phone. Based on this input, choose the most relevant help prompt from these options and return ONLY the prompt text (no explanation): "Where can I find my phone number?", "Where can I find my email?", "What is my email supposed to look like?", "What is my phone number supposed to look like?", "Why do you need my phone number?", "Why do you need my email address?"`
      }

      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          assistantId: "asst_kDu9hssnSRXJjVzKW1axMQCG",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI help prompt")
      }

      const data = await response.json()
      return data.response.trim()
    } catch (error) {
      console.error("Error getting AI help prompt:", error)
      // Fallback to default prompt
      return "What is my email supposed to look like?"
    }
  }

  // Choose the best single age help prompt based on user input
  const getBestAgeHelpPrompt = (userInput: string): string => {
    const input = userInput.trim().toLowerCase()
    if (input.length === 0) return "Why do you need my age?"
    if (/[^0-9]/.test(input)) return "How should I enter my age?"
    const num = parseInt(input)
    if (isNaN(num)) return "How should I enter my age?"
    if (num < 13) return "Is there an age limit?"
    if (num > 120) return "Is my age valid?"
    return "Why do you need my age?"
  }

  const handleHelpPromptClick = async (prompt: string) => {
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `User asked: "${prompt}". Please provide a helpful answer using the registration_step_help_prompt function. Keep your response to exactly one sentence.`,
          assistantId: "asst_kDu9hssnSRXJjVzKW1axMQCG",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get assistant response")
      }

      const data = await response.json()
      addMessage("ai", data.response)
    } catch (error) {
      console.error("Error getting help:", error)
      addMessage(
        "ai",
        "I'm sorry, I couldn't get that information right now. Please try again."
      )
    }
  }

  return {
    currentStep,
    handleMessage,
    addMessage,
    handleHelpPromptClick,
    regenerateUsernameSuggestions,
  }
}
