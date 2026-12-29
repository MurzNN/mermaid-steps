import type { MermaidConfig } from 'mermaid'
import type { CSSProperties, HTMLAttributes } from 'react'
import type { StepStyleOptions } from 'mermaid-steps-core'
import { assertStepStyleOptions, createStyleSession, renderDiagram } from 'mermaid-steps-core'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

export interface MermaidStepsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onError'> {
  diagram: string
  steps: number
  currentStep?: number
  edgesPerStep?: number
  inactiveOpacity?: number
  currentStepStyle?: string
  dimmedStepsStyle?: string
  currentStepEdgeStyle?: string
  dimmedStepsEdgeStyle?: string
  options?: MermaidConfig
  onRendered?: () => void
  onParseError?: (error: unknown) => void
  className?: string
  style?: CSSProperties
}

export function MermaidSteps({
  diagram,
  steps,
  currentStep = 0,
  edgesPerStep = 8,
  inactiveOpacity = 0.2,
  currentStepStyle = '',
  dimmedStepsStyle = '',
  currentStepEdgeStyle = '',
  dimmedStepsEdgeStyle = '',
  options,
  onRendered,
  onParseError,
  ...rest
}: MermaidStepsProps) {
  const root = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<SVGSVGElement | null>(null)
  const styles = useRef(createStyleSession())
  const renderCount = useRef(0)
  // Mermaid uses the id as a CSS selector, so it must not start with a digit.
  const id = `mermaid-steps-${useId().replace(/[^\w-]/g, '')}`
  const optionsKey = JSON.stringify([diagram, options ?? {}])
  const styleOptions: StepStyleOptions = {
    diagram,
    steps,
    currentStep,
    edgesPerStep,
    inactiveOpacity,
    currentStepStyle,
    dimmedStepsStyle,
    currentStepEdgeStyle,
    dimmedStepsEdgeStyle,
  }
  assertStepStyleOptions(styleOptions)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const renderId = `${id}-${++renderCount.current}`
    let active = true
    renderDiagram({
      container: element,
      renderId,
      diagram,
      mermaidOptions: options,
      accept: () => active && root.current === element,
    }).then(
      (rendered) => {
        if (!active) return
        setSvg(rendered)
        if (rendered) onRendered?.()
      },
      (error: unknown) => {
        if (active) onParseError?.(error)
      },
    )
    return () => {
      active = false
    }
    // optionsKey compares option values, so a new object with the same values does not re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsKey])

  useLayoutEffect(() => {
    styles.current.apply(svg, styleOptions)
  })

  return <div ref={root} {...rest} />
}

export default MermaidSteps
