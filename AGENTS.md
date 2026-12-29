# Mermaid Steps

pnpm workspace for progressively revealing Mermaid diagrams. The published
packages do not depend on a parent Slidev checkout.

## Project map

- [packages/mermaid-steps-core](./packages/mermaid-steps-core): private shared
  renderer. Lazily imports `mermaid`, renders when the source or `options`
  values change, and applies step opacity and styles as inline `!important`
  declarations. Bundled into the Vue and React packages.
- [packages/vue-mermaid-steps](./packages/vue-mermaid-steps): Vue 3 component.
- [packages/react-mermaid-steps](./packages/react-mermaid-steps): React component
  with the same props. Events are `onRendered` and `onParseError`.
- [packages/slidev-addon-mermaid-steps](./packages/slidev-addon-mermaid-steps):
  Slidev addon. `components/MermaidSteps.vue` is the global `<MermaidSteps>`.
  It teleports rendering to `document.body` so slide scaling does not break
  Mermaid's text measurement, then moves the finished SVG back.
- [playground/shared](./playground/shared): example diagram and page CSS.
- [playground/vue](./playground/vue) and [playground/react](./playground/react):
  demos.
- [README.md](./README.md): install steps and the shared diagram conventions.

## Development

Run commands from the repository root:

```sh
pnpm test
pnpm run typecheck
pnpm run build
pnpm run build:playground
pnpm run dev
pnpm run dev:react
```

Preserve cumulative step visibility and node/edge class mappings. Custom styles
use semicolon-separated CSS declarations without selectors or braces. When
changing props, update the core, both framework components, the addon
pass-through, the tests, and the README.
