import { writeFileSync } from 'node:fs'

writeFileSync(new URL('../playground-dist/.nojekyll', import.meta.url), '')
writeFileSync(new URL('../playground-dist/index.html', import.meta.url), `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mermaid Steps playgrounds</title>
    <style>
      body { font-family: system-ui, sans-serif; margin: 48px; color: #17243b; background: #f3f6fb; }
      a { color: #3455be; font-weight: 600; margin-right: 24px; }
    </style>
  </head>
  <body>
    <h1>Mermaid Steps</h1>
    <p>Progressively reveal a Mermaid diagram in Vue or React.</p>
    <p>
      <a href="./vue/">Vue playground</a>
      <a href="./react/">React playground</a>
    </p>
  </body>
</html>
`)
