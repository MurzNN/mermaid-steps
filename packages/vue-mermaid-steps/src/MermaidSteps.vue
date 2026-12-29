<script setup lang="ts">
import type { MermaidConfig } from 'mermaid'
import type { StepStyleOptions } from 'mermaid-steps-core'
import type { PropType } from 'vue'
import { createStyleSession, renderDiagram } from 'mermaid-steps-core'
import { nextTick, onMounted, shallowRef, useId, useTemplateRef, watch, watchEffect } from 'vue'

const props = defineProps({
  diagram: {
    type: String,
    required: true,
  },
  steps: {
    type: Number,
    required: true,
  },
  currentStep: {
    type: Number,
    default: 0,
  },
  edgesPerStep: {
    type: Number,
    default: 8,
  },
  inactiveOpacity: {
    type: Number,
    default: 0.2,
  },
  currentStepStyle: {
    type: String,
    default: '',
  },
  dimmedStepsStyle: {
    type: String,
    default: '',
  },
  currentStepEdgeStyle: {
    type: String,
    default: '',
  },
  dimmedStepsEdgeStyle: {
    type: String,
    default: '',
  },
  options: {
    type: Object as PropType<MermaidConfig>,
    default: undefined,
  },
})

const emit = defineEmits<{
  'rendered': []
  'parse-error': [error: unknown]
}>()

const root = useTemplateRef('root')
const svg = shallowRef<SVGSVGElement | null>(null)
// Mermaid uses the id as a CSS selector, so it must not start with a digit.
const id = `mermaid-steps-${useId().replace(/[^\w-]/g, '')}`
let renderCount = 0
const styles = createStyleSession()

async function render() {
  const element = root.value
  if (!element) return
  const renderId = `${id}-${++renderCount}`
  try {
    const rendered = await renderDiagram({
      container: element,
      renderId,
      diagram: props.diagram,
      mermaidOptions: props.options,
      accept: () => root.value === element,
    })
    if (!rendered) return
    svg.value = rendered
    await nextTick()
    emit('rendered')
  } catch (error) {
    emit('parse-error', error)
  }
}

onMounted(render)
// Compared by value, so inline `:options="{ ... }"` objects do not trigger re-renders.
watch(() => JSON.stringify([props.diagram, props.options ?? {}]), render)

function styleOptions(): StepStyleOptions {
  return {
    diagram: props.diagram,
    steps: props.steps,
    currentStep: props.currentStep,
    edgesPerStep: props.edgesPerStep,
    inactiveOpacity: props.inactiveOpacity,
    currentStepStyle: props.currentStepStyle,
    dimmedStepsStyle: props.dimmedStepsStyle,
    currentStepEdgeStyle: props.currentStepEdgeStyle,
    dimmedStepsEdgeStyle: props.dimmedStepsEdgeStyle,
  }
}

watchEffect(() => styles.apply(svg.value, styleOptions()), { flush: 'post' })
</script>

<template>
  <div ref="root" />
</template>
