// AI Chat functionality for Quiz Builder

let isChatOpen = false

// Toggle AI Chat visibility
function toggleAIChat() {
  const chatContainer = document.getElementById("ai-chat-container")
  const fabButton = document.getElementById("ai-chat-fab")
  const fabIcon = document.getElementById("ai-fab-icon")

  isChatOpen = !isChatOpen

  if (isChatOpen) {
    chatContainer.classList.add("open")
    fabButton.classList.add("active")
    fabIcon.classList.remove("bi-robot")
    fabIcon.classList.add("bi-x-lg")
    document.getElementById("ai-chat-input-field").focus()
  } else {
    chatContainer.classList.remove("open")
    fabButton.classList.remove("active")
    fabIcon.classList.remove("bi-x-lg")
    fabIcon.classList.add("bi-robot")
  }
}

// Handle Enter key in chat input
function handleAIChatKeypress(event) {
  if (event.key === "Enter") {
    sendAIMessage()
  }
}

// Send a suggestion from quick buttons
function sendAISuggestion(suggestion) {
  document.getElementById("ai-chat-input-field").value = suggestion
  sendAIMessage()
}

// Send user message
function sendAIMessage() {
  const inputField = document.getElementById("ai-chat-input-field")
  const message = inputField.value.trim()

  if (!message) return

  // Add user message to chat
  addMessageToChat(message, "user")
  inputField.value = ""

  // Show typing indicator
  showTypingIndicator()

  // Simulate AI response (in real app, this would call an API)
  setTimeout(
    () => {
      hideTypingIndicator()
      const response = generateAIResponse(message)
      addMessageToChat(response, "ai")
    },
    1000 + Math.random() * 1000,
  )
}

// Add message to chat
function addMessageToChat(message, sender) {
  const messagesContainer = document.getElementById("ai-chat-messages")

  const messageDiv = document.createElement("div")
  messageDiv.className = `ai-message ${sender}`

  const avatarIcon = sender === "user" ? "bi-person-fill" : "bi-robot"

  messageDiv.innerHTML = `
        <div class="ai-message-avatar">
            <i class="bi ${avatarIcon}"></i>
        </div>
        <div class="ai-message-content">
            <p class="mb-0">${message}</p>
        </div>
    `

  messagesContainer.appendChild(messageDiv)
  messagesContainer.scrollTop = messagesContainer.scrollHeight
}

// Show typing indicator
function showTypingIndicator() {
  const messagesContainer = document.getElementById("ai-chat-messages")

  const typingDiv = document.createElement("div")
  typingDiv.className = "ai-message"
  typingDiv.id = "typing-indicator"

  typingDiv.innerHTML = `
        <div class="ai-message-avatar">
            <i class="bi bi-robot"></i>
        </div>
        <div class="ai-message-content">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `

  messagesContainer.appendChild(typingDiv)
  messagesContainer.scrollTop = messagesContainer.scrollHeight
}

// Hide typing indicator
function hideTypingIndicator() {
  const typingIndicator = document.getElementById("typing-indicator")
  if (typingIndicator) {
    typingIndicator.remove()
  }
}

// Generate AI response based on user message
function generateAIResponse(message) {
  const lowerMessage = message.toLowerCase()

  // Question generation responses
  if (
    lowerMessage.includes("génère") ||
    lowerMessage.includes("genere") ||
    lowerMessage.includes("créer") ||
    lowerMessage.includes("questions")
  ) {
    const topic = extractTopic(message)
    return (
      `Voici 5 questions sur "${topic}" que j'ai générées pour vous:\n\n` +
      `<strong>1.</strong> Quelle est la date principale associée à ${topic}?\n` +
      `<strong>2.</strong> Qui sont les personnages clés de ${topic}?\n` +
      `<strong>3.</strong> Quelles sont les causes principales de ${topic}?\n` +
      `<strong>4.</strong> Quelles ont été les conséquences de ${topic}?\n` +
      `<strong>5.</strong> Comment ${topic} a-t-il influencé la société?\n\n` +
      `<em>Cliquez sur "Ajouter une question" pour les intégrer à votre quiz.</em>`
    )
  }

  // Improvement suggestions
  if (lowerMessage.includes("améliore") || lowerMessage.includes("ameliore") || lowerMessage.includes("améliorer")) {
    return (
      `Voici quelques suggestions pour améliorer vos questions:\n\n` +
      `• <strong>Clarté:</strong> Assurez-vous que chaque question est claire et sans ambiguïté\n` +
      `• <strong>Options:</strong> Proposez des réponses plausibles mais distinctes\n` +
      `• <strong>Difficulté:</strong> Variez le niveau de difficulté progressivement\n` +
      `• <strong>Feedback:</strong> Ajoutez des explications pour chaque réponse`
    )
  }

  // Tips and advice
  if (
    lowerMessage.includes("conseil") ||
    lowerMessage.includes("aide") ||
    lowerMessage.includes("tips") ||
    lowerMessage.includes("bon quiz")
  ) {
    return (
      `Voici mes conseils pour créer un excellent quiz:\n\n` +
      `<strong>1. Structure:</strong> Commencez par des questions faciles, puis augmentez la difficulté\n` +
      `<strong>2. Variété:</strong> Mélangez différents types de questions (QCM, Vrai/Faux, etc.)\n` +
      `<strong>3. Durée:</strong> Limitez à 10-15 questions pour maintenir l'engagement\n` +
      `<strong>4. Feedback:</strong> Fournissez des explications pour aider à l'apprentissage\n` +
      `<strong>5. Test:</strong> Testez votre quiz avant de le partager`
    )
  }

  // Category suggestions
  if (lowerMessage.includes("catégorie") || lowerMessage.includes("categorie") || lowerMessage.includes("sujet")) {
    return (
      `Voici les catégories populaires pour vos quiz:\n\n` +
      `📚 <strong>Histoire:</strong> Événements, personnages, dates importantes\n` +
      `🔬 <strong>Sciences:</strong> Physique, chimie, biologie\n` +
      `🌍 <strong>Géographie:</strong> Pays, capitales, cultures\n` +
      `🧮 <strong>Mathématiques:</strong> Calculs, logique, problèmes\n` +
      `💻 <strong>Technologie:</strong> Informatique, innovations\n` +
      `🎨 <strong>Arts:</strong> Musique, peinture, cinéma`
    )
  }

  // Default response
  return (
    `Je comprends votre demande. Voici comment je peux vous aider:\n\n` +
    `• Générer des questions sur n'importe quel sujet\n` +
    `• Améliorer vos questions existantes\n` +
    `• Suggérer des formats de quiz appropriés\n` +
    `• Donner des conseils pédagogiques\n\n` +
    `N'hésitez pas à me préciser votre besoin!`
  )
}

// Extract topic from message
function extractTopic(message) {
  // Try to extract topic after common keywords
  const patterns = [
    /sur\s+(?:le |la |l'|les |l')?(.+?)(?:\s*$|\s*\?)/i,
    /(?:de |du |des |d'|de l')(.+?)(?:\s*$|\s*\?)/i,
    /questions?\s+(.+?)(?:\s*$|\s*\?)/i,
  ]

  for (const pattern of patterns) {
    const match = message.match(pattern)
    if (match && match[1]) {
      return match[1].trim()
    }
  }

  return "ce sujet"
}
