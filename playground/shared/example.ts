export const exampleDiagram = `flowchart LR
    Idea step1E@--> Plan:::step1
    Plan step2E@--> Frontend[Build frontend]:::step2
    Plan step2Ea@--> Backend[Build backend]:::step2
    Frontend step3E@--> Ship:::step3
    Backend step3Ea@--> Ship

    classDef step1 fill:#dbeafe,stroke:#2563eb
    classDef step2 fill:#d1fae5,stroke:#059669
    classDef step3 fill:#ffedd5,stroke:#ea580c
`

export const exampleSteps = 3

export const repositoryUrl = 'https://github.com/MurzNN/mermaid-steps'
