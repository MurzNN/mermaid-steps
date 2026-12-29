import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import MermaidSteps from '../components/MermaidSteps.vue'

vi.mock('vue-mermaid-steps', () => ({
  default: {
    name: 'VueMermaidSteps',
    props: [
      'diagram', 'steps', 'currentStep', 'edgesPerStep', 'inactiveOpacity',
      'currentStepStyle', 'dimmedStepsStyle', 'currentStepEdgeStyle', 'dimmedStepsEdgeStyle', 'options',
    ],
    emits: ['rendered', 'parse-error'],
    template: '<div />',
  },
}))

const SLIDEV_CLICKS = '$$slidev-clicks-context'

function mountWithClicks(clicks, props) {
  const registered = []
  const context = {
    get current() {
      return clicks.value
    },
    register(el, info) {
      registered.push({ el, info })
    },
    unregister(el) {
      const index = registered.findIndex(entry => entry.el === el)
      if (index >= 0) registered.splice(index, 1)
    },
  }
  const wrapper = mount(MermaidSteps, {
    props: {
      diagram: 'flowchart LR\n  A --> B',
      steps: 3,
      ...props,
    },
    global: {
      provide: {
        [SLIDEV_CLICKS]: ref(context),
      },
    },
  })
  return { wrapper, registered }
}

describe('MermaidSteps Slidev addon', () => {
  it('reveals step 1 at clicks-start and one further step per click', async () => {
    const clicks = ref(0)
    const { wrapper } = mountWithClicks(clicks, { clicksStart: 2 })
    const step = () => wrapper.getComponent({ name: 'VueMermaidSteps' }).props('currentStep')

    expect(step()).toBe(0)
    clicks.value = 1
    await nextTick()
    expect(step()).toBe(0)
    clicks.value = 2
    await nextTick()
    expect(step()).toBe(1)
    clicks.value = 4
    await nextTick()
    expect(step()).toBe(3)
    clicks.value = 5
    await nextTick()
    expect(step()).toBe(3)
  })

  it('reserves clicks through the last step', () => {
    const clicks = ref(0)
    const { registered } = mountWithClicks(clicks, { clicksStart: 2 })
    expect(registered).toEqual([expect.objectContaining({ info: { delta: 0, max: 4 } })])
  })

  it('keeps currentStep when clicks-start is omitted', () => {
    const clicks = ref(3)
    const { wrapper, registered } = mountWithClicks(clicks, { currentStep: 1 })
    expect(wrapper.getComponent({ name: 'VueMermaidSteps' }).props('currentStep')).toBe(1)
    expect(registered).toEqual([])
  })

  it('forwards style props and options to the Vue component', () => {
    const clicks = ref(0)
    const options = { theme: 'dark' }
    const { wrapper } = mountWithClicks(clicks, {
      currentStepStyle: 'fill: red',
      dimmedStepsStyle: 'opacity: 0.1',
      currentStepEdgeStyle: 'stroke: green',
      dimmedStepsEdgeStyle: 'stroke: gray',
      options,
    })
    expect(wrapper.getComponent({ name: 'VueMermaidSteps' }).props()).toMatchObject({
      currentStepStyle: 'fill: red',
      dimmedStepsStyle: 'opacity: 0.1',
      currentStepEdgeStyle: 'stroke: green',
      dimmedStepsEdgeStyle: 'stroke: gray',
      options,
    })
  })

  it('hides the measurement host from export and marks the slide pending', () => {
    const clicks = ref(0)
    const { wrapper } = mountWithClicks(clicks, {})
    const hidden = document.body.querySelector('[data-slidev-export-hide]')
    expect(hidden?.getAttribute('aria-hidden')).toBe('true')
    expect(wrapper.get('.iw-mermaid-steps').attributes('data-slidev-export-pending')).toBe('')
  })
})
