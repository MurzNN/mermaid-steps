# Mermaid Steps

Progressively reveal [Mermaid](https://mermaid.js.org/) diagrams. Nodes and edges
in completed steps stay fully visible; future steps are dimmed. The same diagram
conventions work in Vue, React, and Slidev.

Mermaid v12 is loaded lazily on the client when a component mounts. The diagram
is rendered once, unchanged; step visibility and styles are applied to the
rendered SVG, so moving between steps does not re-render the diagram.

[Vue playground](https://murznn.github.io/mermaid-steps/vue/) |
[React playground](https://murznn.github.io/mermaid-steps/react/) |
[GitHub repository](https://github.com/MurzNN/mermaid-steps)

| Package | Use it for |
| --- | --- |
| [`vue-mermaid-steps`](https://www.npmjs.com/package/vue-mermaid-steps) | Vue 3.5+ applications |
| [`react-mermaid-steps`](https://www.npmjs.com/package/react-mermaid-steps) | React 18 and 19 applications |
| [`slidev-addon-mermaid-steps`](https://www.npmjs.com/package/slidev-addon-mermaid-steps) | Slidev decks. It depends on `vue-mermaid-steps`. |

## Install

### Vue

```sh
pnpm add vue-mermaid-steps
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import MermaidSteps from 'vue-mermaid-steps'

const steps = 3
const currentStep = ref(0)
const diagram = `flowchart LR
    Start step1E@--> Plan:::step1
    Plan step2E@--> Build:::step2
    Build step3E@--> Ship:::step3
`
</script>

<template>
  <button @click="currentStep = Math.max(0, currentStep - 1)">Previous</button>
  <button @click="currentStep = Math.min(steps, currentStep + 1)">Next</button>
  <MermaidSteps :diagram="diagram" :steps="steps" :current-step="currentStep" />
</template>
```

Named import: `import { MermaidSteps } from 'vue-mermaid-steps'`.

### React

```sh
pnpm add react-mermaid-steps
```

```tsx
import { useState } from 'react'
import { MermaidSteps } from 'react-mermaid-steps'

const steps = 3
const diagram = `flowchart LR
    Start step1E@--> Plan:::step1
    Plan step2E@--> Build:::step2
    Build step3E@--> Ship:::step3
`

export function Diagram() {
  const [currentStep, setCurrentStep] = useState(0)
  return (
    <>
      <button onClick={() => setCurrentStep(step => Math.max(0, step - 1))}>Previous</button>
      <button onClick={() => setCurrentStep(step => Math.min(steps, step + 1))}>Next</button>
      <MermaidSteps diagram={diagram} steps={steps} currentStep={currentStep} />
    </>
  )
}
```

`onRendered` and `onParseError` match the Vue events `rendered` and `parse-error`.

### Slidev

```sh
pnpm add slidev-addon-mermaid-steps
```

```md
---
addons:
  - slidev-addon-mermaid-steps
---

# Reveal a diagram

<MermaidSteps
  :steps="3"
  :clicks-start="1"
  diagram="
flowchart LR
    Start step1E@--> Plan:::step1
    Plan step2E@--> Build:::step2
    Build step3E@--> Ship:::step3
"
/>
```

`clicks-start` is the click at which step 1 appears. Each later click reveals one
more step, and the addon reserves those clicks with Slidev. Omit `clicks-start`
and pass `current-step` to drive the diagram yourself. The component renders
outside the slide's scale transform, then moves the finished SVG back, so
Mermaid's text measurement stays correct while the slide is scaled.

## Props

Vue prop names are camelCase in script and kebab-case in templates. React uses
the camelCase names. Slidev templates use the same kebab-case names as Vue, plus
`clicks-start`.

`diagram` and `steps` are required. The other props are optional.

| Prop | Type | Meaning |
| --- | --- | --- |
| `diagram` | `string` | Mermaid source code. |
| `steps` | `number` | Non-negative integer number of step classes to generate. |
| `currentStep` | `number` | Steps to reveal, normally from `0` to `steps`. Defaults to `0`. |
| `edgesPerStep` | `number` | Edge IDs mapped per step, including the base ID. Defaults to `8`. |
| `inactiveOpacity` | `number` | Opacity of future steps, from `0` to `1`. Defaults to `0.2`. |
| `currentStepStyle` | `string` | CSS declarations for nodes in exactly the current step. |
| `dimmedStepsStyle` | `string` | CSS declarations for nodes in future steps. |
| `currentStepEdgeStyle` | `string` | CSS declarations for edges in exactly the current step. |
| `dimmedStepsEdgeStyle` | `string` | CSS declarations for edges in future steps. |
| `options` | `MermaidConfig` | Options passed to `mermaid.initialize`. |

### Step classes

- Assign nodes to `step1`, `step2`, and so on with `:::step1` or `class`.
- Name edges `step1E`, `step2E`, and so on with Mermaid's `id@-->` syntax.
- Elements in steps up to `currentStep` have opacity `1`. Later steps use `inactiveOpacity`.
- At step `0`, every numbered step is dimmed. At `steps`, every numbered step is visible.
- Elements without step classes are left alone. `steps: 0` leaves the diagram unstyled.
- Values of `currentStep` below `0` dim every step. Values above `steps` reveal every step.

### Edges

Each step maps `edgesPerStep` IDs: `stepNE`, then `stepNEa` through the rest of
the alphabet, then `stepNEaa`, and so on. The default of 8 is the base ID plus
`a` through `g`. Manual `class customId stepNE` mappings in the diagram source
are read as well, including when `edgesPerStep` is `0`.

Invalid `inactiveOpacity` or `edgesPerStep` values raise a `RangeError`.

Style strings are semicolon-separated CSS declarations without selectors or
braces. They are applied after the default opacity, with `!important`, on the
same SVG elements Mermaid styles for a `classDef`. Node and edge styles are
independent. Empty strings leave the default opacity behavior. Treat diagram
source and style strings as trusted input.

The diagram is rendered again only when `diagram` or the `options` values
change. A new `options` object with the same values does not re-render. On a
parse error the previous diagram stays visible.

`class` and `style` on the component are applied to the diagram wrapper.

## Development

Node.js 22.12+ and pnpm are required. Commands run from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
pnpm run build
pnpm run dev
pnpm run dev:react
pnpm run build:playground
```

`packages/mermaid-steps-core` is private. The Vue and React packages bundle it,
so it is not installed by application code. Vue and Mermaid are externalized
from the Vue build. React, React DOM, and Mermaid are externalized from the
React build. The Slidev addon ships its `.vue` source for Slidev to compile.

The Vue playground is published at `https://murznn.github.io/mermaid-steps/vue/`
and the React playground at `https://murznn.github.io/mermaid-steps/react/`.
The Pages site root links to both. Asset URLs are relative.

## Releases

[release-it](https://github.com/release-it/release-it) bumps one shared version,
updates [CHANGELOG.md](./CHANGELOG.md), and the release workflow publishes
`vue-mermaid-steps`, `react-mermaid-steps`, and `slidev-addon-mermaid-steps`
together. The private workspace root is not published.

Trusted publishing is configured per npm package. For each public package, open
its **Settings > Trusted Publisher**, choose **GitHub Actions**, and set the
owner to `MurzNN`, the repository to `mermaid-steps`, and the workflow filename
to `release.yml`. `react-mermaid-steps` and `slidev-addon-mermaid-steps` need
that setup before their first publish. The existing `vue-mermaid-steps`
publisher has to point at the renamed `mermaid-steps` repository.

Run **Actions > Release** on `main`. **Dry run** is the default. Disable it to
publish. **npm-only** publishes without a release commit, tag, or GitHub release.

## License

[MIT](./LICENSE), copyright 2026 Alexey Korepov.
