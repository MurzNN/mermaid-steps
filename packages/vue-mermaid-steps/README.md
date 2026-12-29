# vue-mermaid-steps

Vue component from [Mermaid Steps](https://github.com/MurzNN/mermaid-steps). It
progressively reveals a Mermaid diagram: completed steps stay visible, and
future steps are dimmed.

Requires Vue 3.5 or later.

```sh
pnpm add vue-mermaid-steps
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import MermaidSteps from 'vue-mermaid-steps'

const currentStep = ref(0)
const diagram = `flowchart LR
    Start step1E@--> Plan:::step1
    Plan step2E@--> Build:::step2
    Build step3E@--> Ship:::step3
`
</script>

<template>
  <MermaidSteps :diagram="diagram" :steps="3" :current-step="currentStep" />
</template>
```

Both default and named imports (`import { MermaidSteps } from 'vue-mermaid-steps'`)
export the same component.

## Props

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `diagram` | `string` | required | Mermaid source code. |
| `steps` | `number` | required | Number of step classes. |
| `currentStep` | `number` | `0` | Steps to reveal. |
| `edgesPerStep` | `number` | `8` | Edge IDs mapped per step, including `stepNE`. |
| `inactiveOpacity` | `number` | `0.2` | Opacity of future steps, from `0` to `1`. |
| `currentStepStyle` | `string` | `''` | CSS declarations for the current step's nodes. |
| `dimmedStepsStyle` | `string` | `''` | CSS declarations for future steps' nodes. |
| `currentStepEdgeStyle` | `string` | `''` | CSS declarations for the current step's edges. |
| `dimmedStepsEdgeStyle` | `string` | `''` | CSS declarations for future steps' edges. |
| `options` | `MermaidConfig` | Mermaid defaults | Passed to `mermaid.initialize`. |

Assign nodes with `:::step1`. Name edges `step1E@-->`, `step1Ea@-->`, and so on.
Manual `class edgeId step1E` lines are honored. The component emits `rendered`
after a diagram is drawn and `parse-error` when Mermaid rejects the source.
The previous diagram stays on screen after a parse error.

Style strings are semicolon-separated CSS declarations, without selectors or
braces. Invalid `inactiveOpacity` or `edgesPerStep` values throw a `RangeError`.

The diagram renders again only when `diagram` or the `options` values change.
Attributes such as `class` and `style` fall through to the wrapper element.

For React and Slidev, see the [repository README](https://github.com/MurzNN/mermaid-steps#readme).

## License

MIT
