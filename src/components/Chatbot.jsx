import { useState, useRef, useEffect } from 'react'
import { FiMessageCircle, FiX, FiSend, FiMinimize2 } from 'react-icons/fi'
import api from '../utils/api'
import './Chatbot.css'

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState([
    {
      text: 'Merhaba! Staj yönetim sistemi chatbot\'una hoş geldiniz. Size nasıl yardımcı olabilirim?',
      sender: 'bot',
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState([
    'Başvuru nasıl yapılır?',
    'Doküman yükleme',
    'Durum sorgulama',
    'Profil güncelleme'
  ])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus()
    }
  }, [isOpen, isMinimized])

  const handleSendMessage = async (messageText = null) => {
    const textToSend = messageText || inputMessage.trim()
    
    if (!textToSend) return

    // Kullanıcı mesajını ekle
    const userMessage = {
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    }
    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await api.sendChatMessage(textToSend)
      
      // Bot cevabını ekle
      const botMessage = {
        text: response.response,
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botMessage])
      
      // Önerileri güncelle
      if (response.suggestions && response.suggestions.length > 0) {
        setSuggestions(response.suggestions)
      }
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage = {
        text: 'Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.',
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleToggle = () => {
    if (isOpen && !isMinimized) {
      setIsMinimized(true)
    } else if (isOpen && isMinimized) {
      setIsMinimized(false)
    } else {
      setIsOpen(true)
      setIsMinimized(false)
    }
  }

  const handleClose = () => {
    setIsOpen(false)
    setIsMinimized(false)
  }

  // Eğer kullanıcı giriş yapmamışsa chatbot'u gösterme
  const token = localStorage.getItem('token')
  if (!token) return null

  return (
    <div className="chatbot-container">
      {/* Chat Button */}
      {!isOpen && (
        <button 
          className="chatbot-toggle-button"
          onClick={handleToggle}
          aria-label="Chatbot'u aç"
        >
          <FiMessageCircle className="chatbot-icon" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className={`chatbot-window ${isMinimized ? 'minimized' : ''}`}>
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-left">
              <div className="chatbot-avatar">
                <FiMessageCircle />
              </div>
              <div className="chatbot-header-info">
                <h3>Chatbot Desteği</h3>
                <span className="chatbot-status">Çevrimiçi</span>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button 
                className="chatbot-header-button"
                onClick={handleToggle}
                aria-label="Küçült"
              >
                <FiMinimize2 />
              </button>
              <button 
                className="chatbot-header-button"
                onClick={handleClose}
                aria-label="Kapat"
              >
                <FiX />
              </button>
            </div>
          </div>

          {/* Messages */}
          {!isMinimized && (
            <>
              <div className="chatbot-messages">
                {messages.map((message, index) => (
                  <div 
                    key={index} 
                    className={`chatbot-message ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}
                  >
                    <div className="chatbot-message-content">
                      {message.text.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    <span className="chatbot-message-time">
                      {message.timestamp.toLocaleTimeString('tr-TR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>
                ))}
                {isLoading && (
                  <div className="chatbot-message bot-message">
                    <div className="chatbot-message-content">
                      <div className="chatbot-typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggestions */}
              {suggestions.length > 0 && !isLoading && (
                <div className="chatbot-suggestions">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="chatbot-suggestion-button"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="chatbot-input-container">
                <input
                  ref={inputRef}
                  type="text"
                  className="chatbot-input"
                  placeholder="Mesajınızı yazın..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                />
                <button
                  className="chatbot-send-button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || isLoading}
                  aria-label="Gönder"
                >
                  <FiSend />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default Chatbot

