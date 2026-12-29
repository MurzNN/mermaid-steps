import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

vi.mock('react-mermaid-steps', () => ({
  MermaidSteps: (props) => {
    globalThis.__mermaidProps = props
    return <div data-testid="diagram" />
  },
}))

afterEach(() => {
  cleanup()
  delete globalThis.__mermaidProps
})

const props = () => globalThis.__mermaidProps

function button(label) {
  return screen.getByRole('button', { name: label })
}

describe('react playground', () => {
  it('links to the GitHub repository and published npm package', () => {
    render(<App />)
    const links = screen.getByRole('navigation', { name: 'Project links' })
    expect(links.querySelector('a[href="https://github.com/MurzNN/mermaid-steps"]').textContent)
      .toBe('GitHub repository')
    expect(links.querySelector('a[href="https://www.npmjs.com/package/react-mermaid-steps"]').textContent)
      .toBe('npm package')
  })

  it('updates inactive opacity live and resets it with the example', () => {
    render(<App />)
    expect(props().inactiveOpacity).toBe(0.2)
    fireEvent.change(screen.getByLabelText(/Inactive opacity/), { target: { value: '0.5' } })
    expect(props().inactiveOpacity).toBe(0.5)
    expect(document.querySelector('.preview-hint').textContent).toContain('Future steps stay at 50% opacity')
    fireEvent.click(button('Reset example'))
    expect(props().inactiveOpacity).toBe(0.2)
    expect(screen.getByLabelText(/Inactive opacity/).value).toBe('0.2')
  })

  it('updates custom styles live, includes them in usage, and supports clearing and reset', () => {
    render(<App />)
    expect(props()).toMatchObject({ currentStepStyle: '', dimmedStepsStyle: '' })
    const currentStyle = 'fill: #ffe08a; stroke-width: 3px'
    const dimmedStyle = 'opacity: 0.1'
    fireEvent.change(document.getElementById('current-step-style'), { target: { value: currentStyle } })
    fireEvent.change(document.getElementById('dimmed-steps-style'), { target: { value: dimmedStyle } })
    expect(props()).toMatchObject({ currentStepStyle: currentStyle, dimmedStepsStyle: dimmedStyle })
    const usage = document.querySelector('.usage code').textContent
    expect(usage).toContain(`const currentStepStyle = ${JSON.stringify(currentStyle)}`)
    expect(usage).toContain(`const dimmedStepsStyle = ${JSON.stringify(dimmedStyle)}`)
    expect(usage).toContain('currentStepStyle={currentStepStyle}')
    expect(usage).toContain('dimmedStepsStyle={dimmedStepsStyle}')
    expect(screen.queryByText('Unapplied changes.')).toBeNull()

    fireEvent.change(document.getElementById('current-step-style'), { target: { value: '' } })
    fireEvent.change(document.getElementById('dimmed-steps-style'), { target: { value: '' } })
    expect(props()).toMatchObject({ currentStepStyle: '', dimmedStepsStyle: '' })
    fireEvent.change(document.getElementById('current-step-style'), { target: { value: currentStyle } })
    fireEvent.change(document.getElementById('dimmed-steps-style'), { target: { value: dimmedStyle } })
    fireEvent.click(button('Reset example'))
    expect(props()).toMatchObject({ currentStepStyle: '', dimmedStepsStyle: '' })
    expect(document.getElementById('current-step-style').value).toBe('')
    expect(document.getElementById('dimmed-steps-style').value).toBe('')
  })

  it('clears render errors after a successful render', () => {
    render(<App />)
    fireEvent.change(document.getElementById('current-step-style'), { target: { value: 'invalid style' } })
    act(() => props().onParseError(new Error('Invalid style')))
    expect(screen.getByRole('alert').textContent).toContain('Invalid style')
    fireEvent.change(document.getElementById('current-step-style'), { target: { value: 'fill: red' } })
    act(() => props().onRendered())
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('places all style inputs below the chart', () => {
    render(<App />)
    const chart = document.querySelector('.diagram-preview')
    const controls = document.querySelector('.style-controls')
    expect(chart.compareDocumentPosition(controls) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(controls.querySelectorAll('input[type="text"]')).toHaveLength(4)
    expect(document.querySelector('.step-controls input[type="text"]')).toBeNull()
  })

  it.each([
    ['currentStepStyle', 'current-step-style', 'fill: red; filter: drop-shadow(0 0 4px gold);'],
    ['currentStepEdgeStyle', 'current-step-edge-style', 'stroke: gold; stroke-width: 4px;'],
    ['dimmedStepsStyle', 'dimmed-steps-style', 'opacity: 0.1'],
    ['dimmedStepsEdgeStyle', 'dimmed-steps-edge-style', 'opacity: 0.3; stroke: #999'],
  ])('updates %s live, includes it in usage, and clears it on reset', (prop, id, style) => {
    render(<App />)
    expect(props()[prop]).toBe('')
    fireEvent.change(document.getElementById(id), { target: { value: style } })
    expect(props()[prop]).toBe(style)
    const usage = document.querySelector('.usage code').textContent
    expect(usage).toContain(`const ${prop} = ${JSON.stringify(style)}`)
    expect(usage).toContain(`${prop}={${prop}}`)
    expect(screen.queryByText('Unapplied changes.')).toBeNull()
    fireEvent.change(document.getElementById(id), { target: { value: '' } })
    expect(props()[prop]).toBe('')
    fireEvent.change(document.getElementById(id), { target: { value: style } })
    fireEvent.click(button('Reset example'))
    expect(props()[prop]).toBe('')
    expect(document.getElementById(id).value).toBe('')
    expect(document.querySelector('.usage code').textContent).toContain(`const ${prop} = ""`)
  })

  it('reveals steps with buttons and the slider, respecting boundaries', () => {
    render(<App />)
    expect(props().currentStep).toBe(1)
    fireEvent.click(button('Next'))
    expect(props().currentStep).toBe(2)
    fireEvent.click(button('Previous'))
    expect(props().currentStep).toBe(1)
    fireEvent.click(button('Show all'))
    expect(props().currentStep).toBe(3)
    expect(button('Next').disabled).toBe(true)
    fireEvent.click(button('Hide all'))
    expect(props().currentStep).toBe(0)
    expect(button('Previous').disabled).toBe(true)
    fireEvent.change(document.getElementById('current-step'), { target: { value: '2' } })
    expect(props().currentStep).toBe(2)
  })

  it('applies edited source and clamps the current step to a reduced count', () => {
    render(<App />)
    const source = 'flowchart TD\n  A --> B:::step1'
    fireEvent.click(button('Show all'))
    fireEvent.change(document.getElementById('diagram-source'), { target: { value: source } })
    fireEvent.change(document.getElementById('step-count'), { target: { value: '1' } })
    expect(props().steps).toBe(3)
    expect(props().diagram).not.toBe(source)
    expect(screen.getByText('Unapplied changes.')).toBeTruthy()
    fireEvent.submit(document.querySelector('form'))
    expect(props()).toMatchObject({ diagram: source, steps: 1, currentStep: 1 })
  })

  it('supports zero steps', () => {
    render(<App />)
    fireEvent.change(document.getElementById('step-count'), { target: { value: '0' } })
    fireEvent.submit(document.querySelector('form'))
    expect(props()).toMatchObject({ steps: 0, currentStep: 0 })
    expect(document.getElementById('current-step').disabled).toBe(true)
  })

  it.each(['', '-1', '1.5'])('reports invalid step counts: %s', (value) => {
    render(<App />)
    fireEvent.change(document.getElementById('step-count'), { target: { value } })
    fireEvent.submit(document.querySelector('form'))
    expect(screen.getByRole('alert').textContent).toContain('non-negative whole number')
    expect(props().steps).toBe(3)
  })

  it('rejects empty diagrams without replacing the preview', () => {
    render(<App />)
    const original = props().diagram
    fireEvent.change(document.getElementById('diagram-source'), { target: { value: ' ' } })
    fireEvent.submit(document.querySelector('form'))
    expect(screen.getByRole('alert').textContent).toContain('Enter Mermaid diagram code')
    expect(props().diagram).toBe(original)
  })

  it('reports Mermaid errors and resets the complete example', () => {
    render(<App />)
    const original = props().diagram
    fireEvent.change(document.getElementById('diagram-source'), { target: { value: 'not a valid diagram' } })
    fireEvent.submit(document.querySelector('form'))
    act(() => props().onParseError(new Error('Syntax error')))
    expect(screen.getByRole('alert').textContent).toContain('Syntax error')
    fireEvent.click(button('Reset example'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(props()).toMatchObject({ diagram: original, steps: 3, currentStep: 1 })
    expect(document.getElementById('diagram-source').value).toBe(original)
  })
})
