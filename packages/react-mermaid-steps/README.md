# react-mermaid-steps

React component from [Mermaid Steps](https://github.com/MurzNN/mermaid-steps). It
progressively reveals a Mermaid diagram: completed steps stay visible, and
future steps are dimmed.

Requires React 18.3+ or 19.

```sh
pnpm add react-mermaid-steps
```

```tsx
import { useState } from 'react'
import { MermaidSteps } from 'react-mermaid-steps'

const diagram = `flowchart LR
    Start step1E@--> Plan:::step1
    Plan step2E@--> Build:::step2
    Build step3E@--> Ship:::step3
`

export function Diagram() {
  const [currentStep, setCurrentStep] = useState(0)
  return (
    <MermaidSteps
      diagram={diagram}
      steps={3}
      currentStep={currentStep}
      onParseError={error => console.error(error)}
    />
  )
}
```

The default export is the same component. Props match `vue-mermaid-steps`:
`diagram`, `steps`, `currentStep`, `edgesPerStep`, `inactiveOpacity`,
`currentStepStyle`, `dimmedStepsStyle`, `currentStepEdgeStyle`,
`dimmedStepsEdgeStyle`, and `options`. `onRendered` and `onParseError` match
the Vue `rendered` and `parse-error` events. `className` and `style` are applied
to the wrapper element.

Assign nodes with `:::step1`. Name edges `step1E@-->`, `step1Ea@-->`, and so on.
The full prop reference is in the [repository README](https://github.com/MurzNN/mermaid-steps#readme).

## License

MIT
