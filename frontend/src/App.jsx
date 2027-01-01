
import { useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

function App() {
  const [request, setRequest] = useState('')
  const [submittedRequest, setSubmittedRequest] = useState('')
  const [error, setError] = useState('')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [refining, setRefining] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [clientAnswers, setClientAnswers] = useState({})
  const [toast, setToast] = useState('')
  const [showOriginal, setShowOriginal] = useState(false)

  function showToast(message) {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  async function handleAnalyse() {
    const cleanedRequest = request.trim()

    if (!cleanedRequest) {
      setError('Please enter a project request first.')
      setResponse(null)
      return
    }

    setError('')
    setResponse(null)
    setIsEditing(false)
    setClientAnswers({})
    setShowOriginal(false)
    setLoading(true)

    try {
      const result = await fetch(`${API_URL}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: cleanedRequest }),
      })

      const data = await result.json()

      if (!result.ok) {
        throw new Error(data.detail || 'Request failed.')
      }

      setSubmittedRequest(cleanedRequest)
      setResponse(data)

    } catch (err) {
      setError(err.message || 'Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRefine() {
    const answeredQuestions = response.client_questions
      .map((item, index) => ({
        question: item.question,
        answer: (clientAnswers[index] || '').trim(),
      }))
      .filter(item => item.answer.length > 0)

    if (answeredQuestions.length === 0) {
      setError('Please enter at least one client answer before refining.')
      return
    }

    setError('')
    setIsEditing(false)
    setRefining(true)

    try {
      const result = await fetch(`${API_URL}/refine`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request: submittedRequest,
          previous_analysis: response,
          client_answers: answeredQuestions,
        }),
      })

      const data = await result.json()

      if (!result.ok) {
        throw new Error(data.detail || 'Refinement failed.')
      }

      setResponse(data)
      setClientAnswers({})
      showToast('Brief updated with client answers.')

    } catch (err) {
      setError(err.message || 'Unable to refine the brief.')
    } finally {
      setRefining(false)
    }
  }

  function updateField(field, value) {
    setResponse(prev => ({ ...prev, [field]: value }))
  }

  function updateItem(section, index, field, value) {
    setResponse(prev => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }

  function addDeliverable() {
    setResponse(prev => ({
      ...prev,
      deliverables: [
        ...prev.deliverables,
        {
          title: 'New deliverable',
          description: 'Describe what needs to be delivered.',
          status: 'proposed',
        },
      ],
    }))
  }

  function removeDeliverable(index) {
    setResponse(prev => ({
      ...prev,
      deliverables: prev.deliverables.filter((_, i) => i !== index),
    }))
  }

  function updateClientAnswer(index, value) {
    setClientAnswers(prev => ({ ...prev, [index]: value }))
  }

  function renderField(value, onChange, multiline = false) {
    if (!isEditing) return value

    if (multiline) {
      return (
        <textarea
          className="edit-field"
          value={value}
          onChange={event => onChange(event.target.value)}
          rows={3}
        />
      )
    }

    return (
      <input
        className="edit-field"
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    )
  }

  async function copyBrief() {
    if (!response) return

    const briefText = `
PROJECT BRIEF
=============

Project Type:
${response.project_type}

Project Overview:
${response.project_overview}

CONFIRMED REQUIREMENTS
${response.confirmed_requirements.map(item =>
  `- ${item.description}\n  Evidence: "${item.evidence}"`
).join('\n')}

UNCLEAR REQUIREMENTS
${response.unclear_requirements.map(item =>
  `- ${item.description}\n  Reason: ${item.reason}\n  Evidence: "${item.evidence}"`
).join('\n')}

MISSING DECISIONS
${response.missing_decisions.map(item =>
  `- ${item.topic} [To be confirmed]\n  ${item.reason}`
).join('\n')}

DELIVERABLES
${response.deliverables.map(item =>
  `- ${item.title}: ${item.description} (${item.status})`
).join('\n')}

QUESTIONS FOR THE CLIENT
${response.client_questions.map((item, index) =>
  `- ${item.question} (${item.priority} priority)\n  Client Answer: ${clientAnswers[index] || 'Not answered yet'}`
).join('\n')}
`

    try {
      await navigator.clipboard.writeText(briefText.trim())
      showToast('Project brief copied successfully!')
    } catch {
      showToast('Unable to copy. Please try again.')
    }
  }

  const hasAnyAnswer = response?.client_questions?.some(
    (_, index) => (clientAnswers[index] || '').trim().length > 0
  )

  return (
    <div className="app">
      {toast && <div className="toast">{toast}</div>}

      <nav className="navbar">
        <h2>BriefReady.</h2>
        <span>For Freelancers &amp; Developers</span>
      </nav>

      <main className="hero">
        <p className="tagline">CLARITY BEFORE DEVELOPMENT</p>

        <h1>
          Turn vague requests
          <br />
          into clear project briefs.
        </h1>

        <p className="description">
          Understand what your client really needs.
          Identify missing details before you start building.
        </p>

        <section className="input-section">
          <label htmlFor="project-request">
            Paste your client's project request
          </label>

          <textarea
            id="project-request"
            value={request}
            onChange={event => {
              setRequest(event.target.value)
              setError('')
              setResponse(null)
              setIsEditing(false)
              setClientAnswers({})
              setSubmittedRequest('')
              setShowOriginal(false)
            }}
            placeholder="Example: I need an e-commerce website for my clothing business..."
          />

          <p className="ai-notice">
            Your request will be sent to an AI service for analysis.
          </p>

          {error && <p className="error-message">{error}</p>}

          <button
            type="button"
            onClick={handleAnalyse}
            disabled={loading || refining}
          >
            {loading ? 'Analysing Request...' : 'Analyse Request →'}
          </button>
        </section>

        {response && (
          <section className="analysis-results">

            {/* Original Request Panel */}
            <div className="original-request-panel">
              <button
                type="button"
                className="toggle-original-button"
                onClick={() => setShowOriginal(prev => !prev)}
              >
                {showOriginal ? 'Hide Original Request ▲' : 'View Original Request ▼'}
              </button>

              {showOriginal && (
                <div className="original-request-content">
                  <p className="original-request-label">ORIGINAL CLIENT REQUEST</p>
                  <p className="original-request-text">{submittedRequest}</p>
                </div>
              )}
            </div>

            {/* Project Overview */}
            <div className="result-header">
              <p className="tagline">YOUR PROJECT ANALYSIS</p>

              <h2>
                {renderField(
                  response.project_type,
                  value => updateField('project_type', value)
                )}
              </h2>

              {renderField(
                response.project_overview,
                value => updateField('project_overview', value),
                true
              )}

              <div className="edit-actions">
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? 'Save Changes ✓' : 'Edit Brief ✎'}
                </button>

                {!isEditing && (
                  <button
                    type="button"
                    className="copy-button"
                    onClick={copyBrief}
                  >
                    Copy Brief
                  </button>
                )}
              </div>
            </div>

            {/* Confirmed Requirements */}
            <div className="result-section">
              <h3>1. Confirmed Requirements</h3>

              {response.confirmed_requirements.map((item, index) => (
                <div className="result-item" key={index}>
                  <strong>
                    {renderField(
                      item.description,
                      value => updateItem('confirmed_requirements', index, 'description', value)
                    )}
                  </strong>

                  <p>
                    Evidence: {renderField(
                      item.evidence,
                      value => updateItem('confirmed_requirements', index, 'evidence', value)
                    )}
                  </p>
                </div>
              ))}

              {response.confirmed_requirements.length === 0 && (
                <p>No confirmed requirements identified.</p>
              )}
            </div>

            {/* Unclear Requirements */}
            <div className="result-section">
              <h3>2. Unclear Requirements</h3>

              {response.unclear_requirements.map((item, index) => (
                <div className="result-item" key={index}>
                  <strong>
                    {renderField(
                      item.description,
                      value => updateItem('unclear_requirements', index, 'description', value)
                    )}
                  </strong>

                  <p>
                    {renderField(
                      item.reason,
                      value => updateItem('unclear_requirements', index, 'reason', value),
                      true
                    )}
                  </p>

                  <small>
                    Evidence: {renderField(
                      item.evidence,
                      value => updateItem('unclear_requirements', index, 'evidence', value)
                    )}
                  </small>
                </div>
              ))}

              {response.unclear_requirements.length === 0 && (
                <p>No unclear requirements identified.</p>
              )}
            </div>

            {/* Missing Decisions */}
            <div className="result-section">
              <h3>3. Missing Decisions</h3>

              {response.missing_decisions.map((item, index) => (
                <div className="result-item" key={index}>
                  <strong>
                    {renderField(
                      item.topic,
                      value => updateItem('missing_decisions', index, 'topic', value)
                    )}
                  </strong>

                  <span className="tbc-badge">To be confirmed</span>

                  <p>
                    {renderField(
                      item.reason,
                      value => updateItem('missing_decisions', index, 'reason', value),
                      true
                    )}
                  </p>
                </div>
              ))}

              {response.missing_decisions.length === 0 && (
                <p>No missing decisions identified.</p>
              )}
            </div>

            {/* Deliverables Checklist */}
            <div className="result-section">
              <h3>4. Deliverables Checklist</h3>

              {isEditing && (
                <button
                  type="button"
                  className="edit-button"
                  onClick={addDeliverable}
                >
                  + Add Deliverable
                </button>
              )}

              {response.deliverables.map((item, index) => (
                <div className="result-item" key={index}>
                  <strong>
                    {renderField(
                      item.title,
                      value => updateItem('deliverables', index, 'title', value)
                    )}
                  </strong>

                  <p>
                    {renderField(
                      item.description,
                      value => updateItem('deliverables', index, 'description', value),
                      true
                    )}
                  </p>

                  {isEditing ? (
                    <>
                      <select
                        className="edit-field"
                        value={item.status}
                        onChange={event =>
                          updateItem('deliverables', index, 'status', event.target.value)
                        }
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="proposed">Proposed</option>
                      </select>

                      <button
                        type="button"
                        className="remove-button"
                        onClick={() => removeDeliverable(index)}
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <span className={`status ${item.status}`}>
                      {item.status}
                    </span>
                  )}
                </div>
              ))}

              {response.deliverables.length === 0 && (
                <p>No deliverables identified.</p>
              )}
            </div>

            {/* Client Questions */}
            <div className="result-section">
              <h3>5. Questions to Ask the Client</h3>

              {response.client_questions.map((item, index) => (
                <div className="result-item" key={index}>
                  <strong>
                    {renderField(
                      item.question,
                      value => updateItem('client_questions', index, 'question', value)
                    )}
                  </strong>

                  <p>
                    {renderField(
                      item.reason,
                      value => updateItem('client_questions', index, 'reason', value),
                      true
                    )}
                  </p>

                  {isEditing ? (
                    <select
                      className="edit-field"
                      value={item.priority}
                      onChange={event =>
                        updateItem('client_questions', index, 'priority', event.target.value)
                      }
                    >
                      <option value="high">High priority</option>
                      <option value="medium">Medium priority</option>
                      <option value="low">Low priority</option>
                    </select>
                  ) : (
                    <span className={`priority ${item.priority}`}>
                      {item.priority} priority
                    </span>
                  )}

                  <div className="client-answer">
                    <label htmlFor={`client-answer-${index}`}>
                      Client's Answer
                    </label>

                    <textarea
                      id={`client-answer-${index}`}
                      className="edit-field"
                      rows={3}
                      placeholder="Enter the client's response here..."
                      value={clientAnswers[index] || ''}
                      onChange={event =>
                        updateClientAnswer(index, event.target.value)
                      }
                    />
                  </div>
                </div>
              ))}

              {response.client_questions.length === 0 && (
                <p>No clarification questions identified.</p>
              )}

              {response.client_questions.length > 0 && (
                <div className="refine-actions">
                  <button
                    type="button"
                    className="refine-button"
                    onClick={handleRefine}
                    disabled={refining || !hasAnyAnswer}
                  >
                    {refining ? 'Updating Brief...' : 'Refine Brief with Client Answers →'}
                  </button>

                  {!hasAnyAnswer && (
                    <p className="refine-hint">
                      Fill in at least one client answer above to refine the brief.
                    </p>
                  )}
                </div>
              )}
            </div>

          </section>
        )}
      </main>
    </div>
  )
}

export default App
