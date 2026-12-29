import { useMemo, useState } from 'react'
import { MermaidSteps } from 'react-mermaid-steps'
import { exampleDiagram, exampleSteps, repositoryUrl } from '../shared/example'

export default function App() {
  const [draft, setDraft] = useState(exampleDiagram)
  const [draftSteps, setDraftSteps] = useState<number | string>(exampleSteps)
  const [diagram, setDiagram] = useState(exampleDiagram)
  const [steps, setSteps] = useState(exampleSteps)
  const [currentStep, setCurrentStep] = useState(1)
  const [inactiveOpacity, setInactiveOpacity] = useState(0.2)
  const [currentStepStyle, setCurrentStepStyle] = useState('')
  const [dimmedStepsStyle, setDimmedStepsStyle] = useState('')
  const [currentStepEdgeStyle, setCurrentStepEdgeStyle] = useState('')
  const [dimmedStepsEdgeStyle, setDimmedStepsEdgeStyle] = useState('')
  const [inputError, setInputError] = useState('')
  const [renderError, setRenderError] = useState('')

  const pendingChanges = draft !== diagram || Number(draftSteps) !== steps

  function applyDiagram() {
    const count = Number(draftSteps)
    if (draftSteps === '' || !Number.isSafeInteger(count) || count < 0) {
      setInputError('Enter a non-negative whole number of steps.')
      return
    }
    if (!draft.trim()) {
      setInputError('Enter Mermaid diagram code before applying.')
      return
    }
    setInputError('')
    setRenderError('')
    setDiagram(draft)
    setSteps(count)
    setCurrentStep(step => Math.min(step, count))
  }

  function resetExample() {
    setDraft(exampleDiagram)
    setDraftSteps(exampleSteps)
    setCurrentStep(1)
    setInactiveOpacity(0.2)
    setCurrentStepStyle('')
    setDimmedStepsStyle('')
    setCurrentStepEdgeStyle('')
    setDimmedStepsEdgeStyle('')
    setInputError('')
    setRenderError('')
    setDiagram(exampleDiagram)
    setSteps(exampleSteps)
  }

  const usage = useMemo(() => `import { MermaidSteps } from 'react-mermaid-steps'

const currentStepStyle = ${JSON.stringify(currentStepStyle)}
const dimmedStepsStyle = ${JSON.stringify(dimmedStepsStyle)}
const currentStepEdgeStyle = ${JSON.stringify(currentStepEdgeStyle)}
const dimmedStepsEdgeStyle = ${JSON.stringify(dimmedStepsEdgeStyle)}

<MermaidSteps
  diagram={diagram}
  steps={${steps}}
  currentStep={${currentStep}}
  inactiveOpacity={${inactiveOpacity}}
  currentStepStyle={currentStepStyle}
  dimmedStepsStyle={dimmedStepsStyle}
  currentStepEdgeStyle={currentStepEdgeStyle}
  dimmedStepsEdgeStyle={dimmedStepsEdgeStyle}
/>`, [
    currentStep, currentStepEdgeStyle, currentStepStyle, dimmedStepsEdgeStyle, dimmedStepsStyle, inactiveOpacity, steps,
  ])

  return (
    <main>
      <header className="page-header">
        <p className="eyebrow">Mermaid Steps · React</p>
        <h1>Diagrams, one step at a time.</h1>
        <p className="intro">
          Explore <code>react-mermaid-steps</code>. Edit the source, apply your changes,
          and reveal the story behind your diagram.
        </p>
        <nav className="project-links" aria-label="Project links">
          <a href={repositoryUrl}>GitHub repository</a>
          <a href="https://www.npmjs.com/package/react-mermaid-steps">npm package</a>
          <a href="../vue/">Vue playground</a>
        </nav>
      </header>

      <div className="workspace">
        <section className="panel editor-panel" aria-labelledby="editor-heading">
          <div className="panel-heading">
            <h2 id="editor-heading">Diagram source</h2>
            <button type="button" className="subtle" onClick={resetExample}>
              Reset example
            </button>
          </div>
          <form noValidate onSubmit={(event) => { event.preventDefault(); applyDiagram() }}>
            <label htmlFor="diagram-source">Mermaid code</label>
            <textarea
              id="diagram-source"
              value={draft}
              spellCheck={false}
              aria-describedby="source-help"
              onChange={event => setDraft(event.target.value)}
            />
            <p id="source-help" className="hint">
              Use <code>step1</code>, <code>step2</code>, ... for nodes and
              edge IDs like <code>step1E@--&gt;</code> and
              <code>step1Ea@--&gt;</code> (8 edges per step by default;
              configurable with <code>edgesPerStep</code>).
            </p>
            <div className="editor-actions">
              <div>
                <label htmlFor="step-count">Number of steps</label>
                <input
                  id="step-count"
                  value={draftSteps}
                  type="number"
                  min={0}
                  step={1}
                  aria-invalid={Boolean(inputError)}
                  aria-describedby={inputError ? 'input-error' : undefined}
                  onChange={event => setDraftSteps(event.target.value === '' ? '' : Number(event.target.value))}
                />
              </div>
              <button type="submit" className="primary">Apply diagram</button>
            </div>
            {inputError
              ? <p id="input-error" className="error" role="alert">{inputError}</p>
              : <p className="hint" role="status">{pendingChanges ? 'Unapplied changes.' : 'Preview is up to date.'}</p>}
          </form>
        </section>

        <section className="panel preview-panel" aria-labelledby="preview-heading">
          <div className="panel-heading">
            <h2 id="preview-heading">Live preview</h2>
            <output htmlFor="current-step" aria-live="polite">
              Step {currentStep} / {steps}
            </output>
          </div>
          <div className="step-controls">
            <div className="step-buttons">
              <button type="button" disabled={currentStep === 0} onClick={() => setCurrentStep(0)}>Hide all</button>
              <button type="button" disabled={currentStep === 0} onClick={() => setCurrentStep(step => step - 1)}>Previous</button>
              <button type="button" disabled={currentStep === steps} onClick={() => setCurrentStep(step => step + 1)}>Next</button>
              <button type="button" disabled={currentStep === steps} onClick={() => setCurrentStep(steps)}>Show all</button>
            </div>
            <label htmlFor="current-step">Current step</label>
            <input
              id="current-step"
              value={currentStep}
              type="range"
              min={0}
              max={steps}
              disabled={steps === 0}
              onChange={event => setCurrentStep(Number(event.target.value))}
            />
            <label htmlFor="inactive-opacity">
              Inactive opacity: {Math.round(inactiveOpacity * 100)}%
            </label>
            <input
              id="inactive-opacity"
              value={inactiveOpacity}
              type="range"
              min={0}
              max={1}
              step={0.05}
              onChange={event => setInactiveOpacity(Number(event.target.value))}
            />
          </div>
          {renderError && (
            <p className="error" role="alert">
              Mermaid could not render this diagram: {renderError}
            </p>
          )}
          <div className="diagram-preview">
            <MermaidSteps
              diagram={diagram}
              steps={steps}
              currentStep={currentStep}
              inactiveOpacity={inactiveOpacity}
              currentStepStyle={currentStepStyle}
              dimmedStepsStyle={dimmedStepsStyle}
              currentStepEdgeStyle={currentStepEdgeStyle}
              dimmedStepsEdgeStyle={dimmedStepsEdgeStyle}
              options={{ theme: 'default', securityLevel: 'strict' }}
              onParseError={error => setRenderError(error instanceof Error ? error.message : String(error))}
              onRendered={() => setRenderError('')}
            />
          </div>
          <section className="style-controls" aria-labelledby="styles-heading">
            <h2 id="styles-heading">Step styles</h2>
            <label htmlFor="current-step-style">Current step node style</label>
            <input id="current-step-style" value={currentStepStyle} type="text" placeholder="fill: #ffe08a; stroke: #d97706" spellCheck={false} aria-describedby="step-style-help" onChange={event => setCurrentStepStyle(event.target.value)} />
            <label htmlFor="current-step-edge-style">Current step edge style</label>
            <input id="current-step-edge-style" value={currentStepEdgeStyle} type="text" placeholder="stroke: #d97706; stroke-width: 3px" spellCheck={false} aria-describedby="step-style-help" onChange={event => setCurrentStepEdgeStyle(event.target.value)} />
            <label htmlFor="dimmed-steps-style">Dimmed steps node style</label>
            <input id="dimmed-steps-style" value={dimmedStepsStyle} type="text" placeholder="opacity: 0.1" spellCheck={false} aria-describedby="step-style-help" onChange={event => setDimmedStepsStyle(event.target.value)} />
            <label htmlFor="dimmed-steps-edge-style">Dimmed steps edge style</label>
            <input id="dimmed-steps-edge-style" value={dimmedStepsEdgeStyle} type="text" placeholder="opacity: 0.3; stroke: #999" spellCheck={false} aria-describedby="step-style-help" onChange={event => setDimmedStepsEdgeStyle(event.target.value)} />
            <p id="step-style-help" className="hint">
              Styles update live. Use semicolon-separated CSS declarations, such as
              <code>fill: #ffe08a; stroke-width: 3px</code>, without selectors or braces.
              Current step styles affect only the current step, not completed steps.
              Dimmed styles affect future steps. Custom styles can override opacity;
              node and edge styles are independent and applied after default opacity.
              Later declarations override earlier ones; invalid declarations are ignored.
              Clear an input to restore its default styling.
            </p>
          </section>
          <p className="hint preview-hint">
            {`Completed steps are fully visible. Future steps stay at ${Math.round(inactiveOpacity * 100)}% opacity unless overridden by custom styles.`}
            Step 0 dims all numbered steps.
          </p>
        </section>
      </div>

      <section className="usage" aria-labelledby="usage-heading">
        <h2 id="usage-heading">Use it in your React app</h2>
        <pre><code>{usage}</code></pre>
        <p className="hint">
          All props are reactive. Change them from JavaScript or bind them to
          your presentation controls.
        </p>
      </section>
    </main>
  )
}
