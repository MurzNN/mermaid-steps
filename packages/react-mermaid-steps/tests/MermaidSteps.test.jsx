import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import mermaid from 'mermaid'
import MermaidSteps, { MermaidSteps as NamedComponent } from '../src/index'

afterEach(cleanup)

const edgeIds = ['step1E', 'step2E', 'step2Eg', 'step2Eh', 'step3E', 'step3Eab', 'custom', 'L_A_B_0']

function fixture(id) {
  const node = (name, cls = '', style = '') => `<g class="node default ${cls}" id="${id}-flowchart-${name}">`
    + `<rect class="basic label-container" style="${style}"/><g class="label"><text>${name}</text></g></g>`
  const edge = edgeId => `<path id="${id}-${edgeId}" class="flowchart-link" style="stroke-dasharray: 0 0 9 4;"/>`
  return `<svg id="${id}" xmlns="http://www.w3.org/2000/svg">
    <g class="edgePaths">${edgeIds.map(edge).join('')}</g>
    <g class="nodes">${node('Start')}${node('A', 'step1', 'fill:#dbeafe !important')}${node('B', 'step2')}${node('C', 'step3')}</g>
  </svg>`
}

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(async id => ({ svg: fixture(id), bindFunctions: vi.fn() })),
  },
}))

const diagram = 'flowchart TD\n  A --> B'

async function flush() {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0))
  })
}

async function create(props = {}) {
  const onRendered = vi.fn()
  const onParseError = vi.fn()
  const view = render(createElement(MermaidSteps, { diagram, steps: 3, onRendered, onParseError, ...props }))
  await flush()
  return { ...view, onRendered, onParseError }
}

const rootOf = container => container.firstElementChild
const shape = (container, name) => rootOf(container).querySelector(`[id$="-flowchart-${name}"] > rect`)
const label = (container, name) => rootOf(container).querySelector(`[id$="-flowchart-${name}"] > .label`)
const edge = (container, edgeId) => rootOf(container).querySelector(`path[id$="-${edgeId}"]`)
const opacities = elements => elements.map(element => element.style.opacity)
const nodeOpacities = container => opacities(['A', 'B', 'C'].map(name => shape(container, name)))
const edgeOpacities = container => opacities(['step1E', 'step2E', 'step2Eg', 'step3E'].map(id => edge(container, id)))

function expectUntouched(container) {
  expect(shape(container, 'Start').getAttribute('style')).toBe('')
  for (const id of ['step2Eh', 'step3Eab', 'custom', 'L_A_B_0']) {
    expect(edge(container, id).getAttribute('style')).toBe('stroke-dasharray: 0 0 9 4;')
  }
}

describe('MermaidSteps', () => {
  it('exports the same component as default and named exports', () => {
    expect(NamedComponent).toBe(MermaidSteps)
  })

  it('renders the unchanged source with Mermaid defaults and reports rendered', async () => {
    const { container, onRendered } = await create()
    expect(mermaid.initialize).toHaveBeenCalledExactlyOnceWith({ startOnLoad: false })
    const [id, source] = mermaid.render.mock.lastCall
    expect(id).toMatch(/^mermaid-steps-[\w-]+-1$/)
    expect(source).toBe(diagram)
    expect(rootOf(container).querySelector('svg').id).toBe(id)
    const { bindFunctions } = await mermaid.render.mock.results[0].value
    expect(bindFunctions).toHaveBeenCalledWith(rootOf(container))
    expect(onRendered).toHaveBeenCalledTimes(1)
  })

  it('re-renders only when the diagram or option values change', async () => {
    const view = await create({ options: { theme: 'dark' } })
    expect(mermaid.initialize).toHaveBeenLastCalledWith({ theme: 'dark', startOnLoad: false })
    view.rerender(createElement(MermaidSteps, {
      diagram, steps: 3, currentStep: 2, inactiveOpacity: 0.5, options: { theme: 'dark' },
    }))
    await flush()
    expect(mermaid.render).toHaveBeenCalledTimes(1)

    view.rerender(createElement(MermaidSteps, { diagram, steps: 3, options: { theme: 'forest' } }))
    await flush()
    expect(mermaid.initialize).toHaveBeenLastCalledWith({ theme: 'forest', startOnLoad: false })
    view.rerender(createElement(MermaidSteps, {
      diagram: 'flowchart LR\n  X --> Y',
      steps: 3,
      currentStep: 2,
      inactiveOpacity: 0.5,
      options: { theme: 'forest' },
    }))
    await flush()
    expect(mermaid.render).toHaveBeenCalledTimes(3)
    expect(mermaid.render.mock.lastCall[1]).toBe('flowchart LR\n  X --> Y')
    expect(nodeOpacities(view.container)).toEqual(['1', '1', '0.5'])
  })

  it.each([
    [0, ['0.2', '0.2', '0.2'], ['0.2', '0.2', '0.2', '0.2']],
    [1, ['1', '0.2', '0.2'], ['1', '0.2', '0.2', '0.2']],
    [2, ['1', '1', '0.2'], ['1', '1', '1', '0.2']],
    [3, ['1', '1', '1'], ['1', '1', '1', '1']],
  ])('reveals steps cumulatively at step %i', async (currentStep, nodes, edges) => {
    const { container } = await create({ currentStep })
    expect(nodeOpacities(container)).toEqual(nodes)
    expect(label(container, 'B').style.opacity).toBe(nodes[1])
    expect(edgeOpacities(container)).toEqual(edges)
    expectUntouched(container)
  })

  it('updates styles without re-rendering and restores Mermaid inline styles', async () => {
    const view = await create()
    view.rerender(createElement(MermaidSteps, { diagram, steps: 3, currentStep: 3 }))
    expect(nodeOpacities(view.container)).toEqual(['1', '1', '1'])
    view.rerender(createElement(MermaidSteps, { diagram, steps: 3, currentStep: 1, inactiveOpacity: 0 }))
    expect(nodeOpacities(view.container)).toEqual(['1', '0', '0'])
    expect(shape(view.container, 'A').style.getPropertyValue('fill')).toBe('#dbeafe')
    expect(shape(view.container, 'A').style.getPropertyPriority('opacity')).toBe('important')
    view.rerender(createElement(MermaidSteps, { diagram, steps: 0, currentStep: 1, inactiveOpacity: 0 }))
    expect(shape(view.container, 'A').getAttribute('style')).toBe('fill:#dbeafe !important')
    expect(shape(view.container, 'B').getAttribute('style')).toBe('')
    expect(edge(view.container, 'step1E').getAttribute('style')).toBe('stroke-dasharray: 0 0 9 4;')
    expect(mermaid.render).toHaveBeenCalledTimes(1)
  })

  it.each([-1, 4])('treats out-of-range step %i as all dimmed or all revealed', async currentStep => {
    const { container } = await create({ currentStep, currentStepStyle: 'fill:red', dimmedStepsStyle: 'fill:gray' })
    const dimmed = currentStep < 0
    expect(nodeOpacities(container)).toEqual(dimmed ? ['0.2', '0.2', '0.2'] : ['1', '1', '1'])
    expect(shape(container, 'B').style.fill).toBe(dimmed ? 'gray' : '')
  })

  it('applies node CSS to current and dimmed steps only', async () => {
    const view = await create({
      currentStep: 2,
      currentStepStyle: 'fill: #f99; stroke: #f00; opacity: 0.9',
      dimmedStepsStyle: 'stroke: #999; opacity: 0.1',
    })
    expect(shape(view.container, 'A').style.stroke).toBe('')
    expect(shape(view.container, 'B').style.fill).toBe('#f99')
    expect(label(view.container, 'B').style.stroke).toBe('#f00')
    expect(nodeOpacities(view.container)).toEqual(['1', '0.9', '0.1'])
    expect(edgeOpacities(view.container)).toEqual(['1', '1', '1', '0.2'])
    expect(edge(view.container, 'step2E').style.stroke).toBe('')

    view.rerender(createElement(MermaidSteps, {
      diagram, steps: 3, currentStep: 2, currentStepStyle: 'fill: rgb(1, 2, 3)', dimmedStepsStyle: '',
    }))
    expect(shape(view.container, 'B').style.fill).toMatch(/^rgb\(1, ?2, ?3\)$/)
    expect(shape(view.container, 'B').style.stroke).toBe('')
    expect(nodeOpacities(view.container)).toEqual(['1', '1', '0.2'])
  })

  it('applies edge CSS without changing nodes', async () => {
    const view = await create({
      currentStep: 1,
      currentStepEdgeStyle: 'stroke: green; opacity: 0.9',
      dimmedStepsEdgeStyle: 'stroke: gray; opacity: 0.1',
    })
    expect(edgeOpacities(view.container)).toEqual(['0.9', '0.1', '0.1', '0.1'])
    expect(edge(view.container, 'step1E').style.stroke).toBe('green')
    expect(edge(view.container, 'step3E').style.stroke).toBe('gray')
    expect(shape(view.container, 'A').style.stroke).toBe('')
    view.rerender(createElement(MermaidSteps, {
      diagram, steps: 3, currentStep: 1, currentStepEdgeStyle: '', dimmedStepsEdgeStyle: '',
    }))
    expect(edgeOpacities(view.container)).toEqual(['1', '0.2', '0.2', '0.2'])
    expect(edge(view.container, 'step1E').style.stroke).toBe('')
    expectUntouched(view.container)
  })

  it('reapplies current-step styles over Mermaid styles when the step changes', async () => {
    const view = await create({
      currentStep: 1,
      currentStepStyle: 'fill: red; filter: drop-shadow(0 0 4px gold);',
      currentStepEdgeStyle: 'stroke: green; stroke-width: 4px;',
    })
    expect(shape(view.container, 'A').style.fill).toBe('red')
    expect(shape(view.container, 'A').style.filter).toBe('drop-shadow(0 0 4px gold)')
    expect(label(view.container, 'A').style.fill).toBe('red')
    expect(edge(view.container, 'step1E').style.stroke).toBe('green')
    expect(edge(view.container, 'step1E').style.strokeWidth).toBe('4px')
    expect(edge(view.container, 'step2E').style.stroke).toBe('')

    view.rerender(createElement(MermaidSteps, {
      diagram,
      steps: 3,
      currentStep: 2,
      currentStepStyle: 'fill: red; filter: drop-shadow(0 0 4px gold);',
      currentStepEdgeStyle: 'stroke: green; stroke-width: 4px;',
    }))
    expect(shape(view.container, 'A').style.fill).toBe('#dbeafe')
    expect(shape(view.container, 'B').style.fill).toBe('red')
    expect(edge(view.container, 'step2Eg').style.stroke).toBe('green')
    view.rerender(createElement(MermaidSteps, {
      diagram, steps: 3, currentStep: 2, currentStepStyle: '', currentStepEdgeStyle: '',
    }))
    expect(shape(view.container, 'B').style.fill).toBe('')
    expect(edge(view.container, 'step2E').style.stroke).toBe('')
  })

  it('maps custom edge counts, including suffixes beyond z', async () => {
    const view = await create({ edgesPerStep: 9 })
    expect(edge(view.container, 'step2Eh').style.opacity).toBe('0.2')
    expect(edge(view.container, 'step3Eab').style.opacity).toBe('')
    view.rerender(createElement(MermaidSteps, { diagram, steps: 3, edgesPerStep: 29 }))
    expect(edge(view.container, 'step3Eab').style.opacity).toBe('0.2')
    view.rerender(createElement(MermaidSteps, { diagram, steps: 3, edgesPerStep: 1 }))
    expect(edge(view.container, 'step2E').style.opacity).toBe('0.2')
    expect(edge(view.container, 'step2Eg').style.opacity).toBe('')
  })

  it('maps manual edge class mappings, even with automatic mappings disabled', async () => {
    const { container } = await create({
      diagram: `${diagram}\nclass custom,L_A_B_0 step2E`,
      currentStep: 2,
      edgesPerStep: 0,
      currentStepEdgeStyle: 'stroke: red;',
    })
    expect(edge(container, 'custom').style.stroke).toBe('red')
    expect(edge(container, 'L_A_B_0').style.opacity).toBe('1')
    expect(edge(container, 'step2E').getAttribute('style')).toBe('stroke-dasharray: 0 0 9 4;')
    expect(nodeOpacities(container)).toEqual(['1', '1', '0.2'])
  })

  it.each([-0.1, 1.1, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid inactive opacity %s', (inactiveOpacity) => {
    expect(() => render(createElement(MermaidSteps, { diagram, steps: 3, inactiveOpacity }))).toThrow(
      'inactiveOpacity must be a finite number between 0 and 1',
    )
  })

  it.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid edge count %s', (edgesPerStep) => {
    expect(() => render(createElement(MermaidSteps, { diagram, steps: 3, edgesPerStep }))).toThrow(
      'edgesPerStep must be a non-negative safe integer',
    )
  })

  it('keeps the previous diagram on errors, reports parse-error, and cleans up', async () => {
    const view = await create({ currentStep: 1 })
    const error = new Error('Parse error')
    mermaid.render.mockImplementationOnce(async id => {
      document.body.insertAdjacentHTML('beforeend', `<div id="d${id}"></div>`)
      throw error
    })
    view.rerender(createElement(MermaidSteps, { diagram: 'invalid', steps: 3, currentStep: 1, onParseError: view.onParseError }))
    await flush()
    expect(view.onParseError).toHaveBeenCalledWith(error)
    expect(nodeOpacities(view.container)).toEqual(['1', '0.2', '0.2'])
    expect(document.querySelector('[id^="dmermaid-steps"]')).toBeNull()
  })

  it('forwards attributes to the diagram container', async () => {
    const { container } = await create({ className: 'diagram-frame', style: { width: '50%' } })
    expect(rootOf(container).classList.contains('diagram-frame')).toBe(true)
    expect(rootOf(container).style.width).toBe('50%')
  })

  it('ignores renders that finish after unmounting', async () => {
    const onRendered = vi.fn()
    const view = render(createElement(MermaidSteps, { diagram, steps: 3, onRendered }))
    view.unmount()
    await flush()
    expect(onRendered).not.toHaveBeenCalled()
  })
})
