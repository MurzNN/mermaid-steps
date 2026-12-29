<!--
  Slidev slide-safe wrapper around `vue-mermaid-steps`.

  Slidev scales `#slide-content` with
  `transform: scale(var(--slidev-slide-scale))`. `MermaidSteps` calls
  `mermaid.render()` and sizes HTML labels with `getBoundingClientRect()`.
  That rectangle is in viewport pixels. Mermaid writes it onto
  `<foreignObject>` `width` and `height`, which are SVG user units. Under a
  scale other than 1 the boxes no longer match the text, and the text is
  clipped. A scale above 1 makes the boxes too large instead.

  Mermaid issue: https://github.com/mermaid-js/mermaid/issues/8113

  The live component stays teleported to `document.body` for every render,
  including later `currentStep` updates. Only the finished `<svg>` is moved
  into this component, where the slide scale applies to the whole drawing.
  Moving the component itself back under the scale would make the next step
  measure wrong again.

  `visibility: hidden` keeps a layout box, so Mermaid can still measure the
  labels. `display: none` collapses that box and the render measures zeros
  (https://github.com/mermaid-js/mermaid/issues/1846).

  The SVG node is moved, not cloned, and only after the render task finishes,
  so `bindFunctions` click listeners are already attached and move with it.
-->
<script setup lang="ts">
import type { MermaidConfig } from "mermaid";
import type { Ref } from "vue";
import { computed, inject, onBeforeUnmount, onMounted, ref, useAttrs, watch } from "vue";
import MermaidSteps from "vue-mermaid-steps";

/** Same key Slidev provides (`injectionClicksContext`), without depending on `@slidev/client`. */
const SLIDEV_CLICKS = "$$slidev-clicks-context";

interface SlidevClicks {
  current: number;
  register: (el: object, info: { delta: number; max: number }) => void;
  unregister: (el: object) => void;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    diagram: string;
    steps: number;
    currentStep?: number;
    edgesPerStep?: number;
    inactiveOpacity?: number;
    currentStepStyle?: string;
    dimmedStepsStyle?: string;
    currentStepEdgeStyle?: string;
    dimmedStepsEdgeStyle?: string;
    options?: MermaidConfig;
    /**
     * Slidev click at which step 1 appears. Later clicks advance one step
     * each. Omit it to control the diagram with `currentStep` instead.
     */
    clicksStart?: number;
  }>(),
  {
    currentStep: 0,
    edgesPerStep: 8,
    inactiveOpacity: 0.2,
    currentStepStyle: "",
    dimmedStepsStyle: "",
    currentStepEdgeStyle: "",
    dimmedStepsEdgeStyle: "",
    options: undefined,
    clicksStart: undefined,
  },
);

const emit = defineEmits<{
  rendered: [];
  "parse-error": [error: unknown];
}>();

const clicksContext = inject<Ref<SlidevClicks> | null>(SLIDEV_CLICKS, null);
const clicksMarker = {};

// Reserve clicks so Slidev's total includes this diagram when `clicks` is not set in frontmatter.
watch(
  () => [props.clicksStart, props.steps] as const,
  ([start, steps]) => {
    if (!clicksContext) return;
    if (start == null) {
      clicksContext.value.unregister(clicksMarker);
      return;
    }
    clicksContext.value.register(clicksMarker, { delta: 0, max: start + steps - 1 });
  },
  { immediate: true },
);

onBeforeUnmount(() => clicksContext?.value.unregister(clicksMarker));

const resolvedStep = computed(() => {
  if (props.clicksStart == null || !clicksContext) return props.currentStep;
  const revealed = clicksContext.value.current - props.clicksStart + 1;
  return Math.min(props.steps, Math.max(0, revealed));
});

const attrs = useAttrs();
const visible = ref<HTMLElement | null>(null);
const scratch = ref<HTMLElement | null>(null);
const pending = ref(true);

let observer: MutationObserver | null = null;
let publishTimer = 0;

function finishedSvg() {
  const scratchEl = scratch.value;
  if (!scratchEl) return null;
  // mermaid.render() appends a temporary `d<id>` div and an empty <svg>
  // while it measures. Moving that svg aborts the render. The temporary div
  // is gone once the real diagram, which has a viewBox, is inserted.
  if (scratchEl.querySelector('[id^="dmermaid-"]')) return null;
  const svg = scratchEl.querySelector("svg");
  if (!svg?.getAttribute("viewBox")) return null;
  return svg;
}

function publish() {
  const svg = finishedSvg();
  const host = visible.value;
  if (!svg || !host || svg.parentElement === host) {
    if (svg && host && svg.parentElement === host) pending.value = false;
    return;
  }
  host.replaceChildren(svg);
  pending.value = false;
}

function schedulePublish() {
  pending.value = true;
  window.clearTimeout(publishTimer);
  publishTimer = window.setTimeout(publish, 0);
}

onMounted(() => {
  if (!scratch.value) return;
  observer = new MutationObserver(schedulePublish);
  observer.observe(scratch.value, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
  });
  schedulePublish();
});

onBeforeUnmount(() => {
  observer?.disconnect();
  window.clearTimeout(publishTimer);
});
</script>

<template>
  <div
    ref="visible"
    class="iw-mermaid-steps"
    v-bind="attrs"
    :data-slidev-export-pending="pending ? '' : undefined"
  />
  <Teleport to="body">
    <div ref="scratch" class="iw-mermaid-steps-scratch" data-slidev-export-hide aria-hidden="true">
      <MermaidSteps
        :diagram="props.diagram"
        :steps="props.steps"
        :current-step="resolvedStep"
        :edges-per-step="props.edgesPerStep"
        :inactive-opacity="props.inactiveOpacity"
        :current-step-style="props.currentStepStyle"
        :dimmed-steps-style="props.dimmedStepsStyle"
        :current-step-edge-style="props.currentStepEdgeStyle"
        :dimmed-steps-edge-style="props.dimmedStepsEdgeStyle"
        :options="props.options"
        @rendered="emit('rendered')"
        @parse-error="emit('parse-error', $event)"
      />
    </div>
  </Teleport>
</template>

<style>
.iw-mermaid-steps-scratch {
  position: fixed;
  left: 0;
  top: 0;
  visibility: hidden;
  pointer-events: none;
}
</style>
