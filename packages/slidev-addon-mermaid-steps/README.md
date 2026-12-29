# slidev-addon-mermaid-steps

Slidev addon from [Mermaid Steps](https://github.com/MurzNN/mermaid-steps). It
registers a global `<MermaidSteps>` component that progressively reveals a
Mermaid diagram and stays readable while Slidev scales the slide.

```sh
pnpm add slidev-addon-mermaid-steps
```

```md
---
addons:
  - slidev-addon-mermaid-steps
---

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

`clicks-start` is the click where step 1 appears. Each following click reveals
one more step. Leave it off and set `current-step` when the diagram should not
follow Slidev's clicks.

The component accepts the same props as [`vue-mermaid-steps`](https://www.npmjs.com/package/vue-mermaid-steps),
which this addon installs for you: `edges-per-step`, `inactive-opacity`, the
four style props, and `options`. It emits `rendered` and `parse-error`.

The full diagram conventions are in the [repository README](https://github.com/MurzNN/mermaid-steps#readme).

## License

MIT
