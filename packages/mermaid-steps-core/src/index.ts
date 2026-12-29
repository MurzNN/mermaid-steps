import type { MermaidConfig } from 'mermaid'

export interface StepStyleOptions {
  diagram: string
  steps: number
  currentStep: number
  edgesPerStep: number
  inactiveOpacity: number
  currentStepStyle: string
  dimmedStepsStyle: string
  currentStepEdgeStyle: string
  dimmedStepsEdgeStyle: string
}

export function assertStepStyleOptions(options: Pick<StepStyleOptions, 'edgesPerStep' | 'inactiveOpacity'>) {
  if (!Number.isSafeInteger(options.edgesPerStep) || options.edgesPerStep < 0) {
    throw new RangeError('edgesPerStep must be a non-negative safe integer')
  }
  if (!Number.isFinite(options.inactiveOpacity) || options.inactiveOpacity < 0 || options.inactiveOpacity > 1) {
    throw new RangeError('inactiveOpacity must be a finite number between 0 and 1')
  }
}

export function edgeSuffixes(edgesPerStep: number) {
  return Array.from({ length: edgesPerStep }, (_, index) => {
    let suffix = ''
    for (let value = index; value > 0; value = Math.floor((value - 1) / 26)) {
      suffix = String.fromCharCode(97 + (value - 1) % 26) + suffix
    }
    return suffix
  })
}

/** Mermaid edge IDs mapped to step numbers: generated `stepNE*` IDs plus `class id stepNE` mappings. */
export function stepByEdgeId(diagram: string, steps: number, suffixes: readonly string[]) {
  const stepById = new Map<string, number>()
  for (let step = 1; step <= steps; step++) {
    for (const suffix of suffixes) stepById.set(`step${step}E${suffix}`, step)
  }
  for (const [, ids, classes] of diagram.matchAll(
    /(?:^|[;\n])\s*class[ \t]+([^\s;]+)[ \t]+([^\s;]+)/g,
  )) {
    for (const className of classes.split(',')) {
      const step = Number(/^step(\d+)E$/.exec(className)?.[1])
      if (step >= 1 && step <= steps) {
        for (const edgeId of ids.split(',')) stepById.set(edgeId, step)
      }
    }
  }
  return stepById
}

export function createStyleSession() {
  const originalStyles = new Map<SVGElement, string | null>()

  function restoreStyles() {
    for (const [element, style] of originalStyles) {
      if (style === null) element.removeAttribute('style')
      else element.setAttribute('style', style)
    }
    originalStyles.clear()
  }

  // Inline `!important` is required to override Mermaid, which inlines classDef styles as `!important`.
  function setStyles(elements: Iterable<SVGElement>, css: string) {
    const declarations = document.createElement('span').style
    declarations.cssText = css
    if (!declarations.length) return
    for (const element of elements) {
      if (!originalStyles.has(element)) originalStyles.set(element, element.getAttribute('style'))
      for (let index = 0; index < declarations.length; index++) {
        const property = declarations.item(index)
        element.style.setProperty(property, declarations.getPropertyValue(property), 'important')
      }
    }
  }

  function apply(svg: SVGSVGElement | null, options: StepStyleOptions) {
    assertStepStyleOptions(options)
    const edgeSteps = stepByEdgeId(options.diagram, options.steps, edgeSuffixes(options.edgesPerStep))
    restoreStyles()
    if (!svg) return

    // Mermaid prefixes rendered edge IDs with the SVG id.
    const edgesByStep = new Map<number, SVGElement[]>()
    for (const edge of svg.querySelectorAll<SVGElement>('path.flowchart-link')) {
      const step = edge.id.startsWith(`${svg.id}-`) && edgeSteps.get(edge.id.slice(svg.id.length + 1))
      if (step) edgesByStep.set(step, [...edgesByStep.get(step) ?? [], edge])
    }

    for (let step = 1; step <= options.steps; step++) {
      const isCurrent = step === options.currentStep
      const isDimmed = step > options.currentStep
      const opacity = `opacity:${isDimmed ? options.inactiveOpacity : 1}`
      const nodeStyle = isDimmed ? options.dimmedStepsStyle : isCurrent ? options.currentStepStyle : ''
      const edgeStyle = isDimmed ? options.dimmedStepsEdgeStyle : isCurrent ? options.currentStepEdgeStyle : ''
      const edges = edgesByStep.get(step) ?? []

      // Same targets as a Mermaid `classDef stepN`, which styles `.stepN > *`.
      setStyles(svg.querySelectorAll<SVGElement>(`.step${step} > *`), `${opacity};${nodeStyle}`)
      setStyles(edges, `${opacity};${edgeStyle}`)
    }
  }

  return { apply }
}

export async function renderDiagram(options: {
  container: HTMLElement
  renderId: string
  diagram: string
  mermaidOptions?: MermaidConfig
  /** Return false when the component unmounted before Mermaid finished. */
  accept?: () => boolean
}) {
  const { container, renderId, diagram, mermaidOptions, accept = () => true } = options
  try {
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({ ...mermaidOptions, startOnLoad: false })
    // Mermaid queues render calls, so results always arrive in request order.
    const result = await mermaid.render(renderId, diagram)
    if (!accept()) return null
    container.innerHTML = result.svg
    result.bindFunctions?.(container)
    return container.querySelector('svg')
  } catch (error) {
    // Mermaid leaves its temporary render container in the document when rendering fails.
    document.getElementById(`d${renderId}`)?.remove()
    throw error
  }
}
