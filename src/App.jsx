import { useEffect, useRef, useState } from "react";

const suggestedQuestions = [
  "What experience does Joel have?",
  "Does Joel have any certifications?",
  "Which technologies has Joel worked with?",
];

function App() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const feedRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    feedRef.current?.scrollTo({
      top: feedRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  async function askQuestion(text) {
    const trimmedQuestion = text.trim();
    if (!trimmedQuestion || isLoading) return;

    setMessages((current) => [...current, { role: "user", text: trimmedQuestion }]);
    setQuestion("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmedQuestion }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "The request could not be completed.");
      }

      setMessages((current) => [...current, { role: "assistant", text: data.answer }]);
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the RAG server.");
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    askQuestion(question);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      askQuestion(question);
    }
  }

  function clearConversation() {
    setMessages([]);
    setQuestion("");
    setError("");
    inputRef.current?.focus();
  }

  const isEmpty = messages.length === 0;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Resume RAG home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M14 4v4h4M8.5 12h7M8.5 15.5h7"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-name">resume<span>rag</span></span>
        </a>
        <div className="topbar-right">
          <span className="status-pill"><span /> Resume knowledge base</span>
          {messages.length > 0 && (
            <button className="clear-button" onClick={clearConversation} type="button">
              New chat
            </button>
          )}
        </div>
      </header>

      <section className={`chat-area${isEmpty ? " chat-area-empty" : ""}`}>
        {isEmpty ? (
          <div className="welcome">
            <div className="welcome-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3.5 14.2 9.8l6.3 2.2-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2L12 3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="eyebrow">YOUR RESUME, CONVERSATIONAL</p>
            <h1>Get to know Joel.</h1>
            <p className="welcome-copy">
              Ask a question about Joel&apos;s experience, skills, or background.
              Answers are grounded in the resume.
            </p>
            <div className="suggestions" aria-label="Suggested questions">
              {suggestedQuestions.map((suggestion) => (
                <button
                  className="suggestion"
                  key={suggestion}
                  onClick={() => askQuestion(suggestion)}
                  type="button"
                >
                  {suggestion}
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="message-list" ref={feedRef} aria-live="polite">
            {messages.map((message, index) => (
              <article className={`message message-${message.role}`} key={`${index}-${message.role}`}>
                {message.role === "assistant" && (
                  <span className="message-avatar" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 3.5 14.2 9.8l6.3 2.2-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2L12 3.5Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
                <div className="message-content">
                  <p className="message-label">
                    {message.role === "user" ? "You" : "Resume assistant"}
                  </p>
                  <p className="message-text">{message.text}</p>
                </div>
              </article>
            ))}
            {isLoading && (
              <article className="message message-assistant" aria-label="Generating answer">
                <span className="message-avatar" aria-hidden="true">✦</span>
                <div className="message-content">
                  <p className="message-label">Resume assistant</p>
                  <div className="typing-indicator" aria-hidden="true">
                    <span /><span /><span />
                  </div>
                </div>
              </article>
            )}
            <div className="feed-end" />
          </div>
        )}
      </section>

      <div className="composer-wrap">
        {error && <p className="error-message" role="alert">{error}</p>}
        <form className="composer" onSubmit={handleSubmit}>
          <textarea
            aria-label="Ask about Joel's resume"
            autoComplete="off"
            maxLength={500}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about Joel's resume..."
            ref={inputRef}
            rows={1}
            value={question}
          />
          <button
            aria-label="Send question"
            className="send-button"
            disabled={!question.trim() || isLoading}
            type="submit"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
        <p className="composer-hint">Answers are generated from resume content and may not be perfect.</p>
      </div>
    </main>
  );
}

export default App;
