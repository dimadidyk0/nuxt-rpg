import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HealthChange from '~/components/Health/Change/index.vue'

describe('HealthChange', () => {
  it('passes the value to every animation', async () => {
    const wrapper = await mountSuspended(HealthChange, { props: { value: 100 } })

    const children = [
      wrapper.findComponent({ name: 'HealthChangeAmountAnimation' }),
      wrapper.findComponent({ name: 'HealthChangeHealAnimation' })
    ]

    for (const child of children) {
      expect(child.exists()).toBe(true)
      expect(child.props('value')).toBe(100)
    }

    await wrapper.setProps({ value: 80 })

    for (const child of children) {
      expect(child.props('value')).toBe(80)
    }
  })

  it('shows a popup and no particles on damage', async () => {
    const wrapper = await mountSuspended(HealthChange, { props: { value: 100 } })

    await wrapper.setProps({ value: 90 })

    expect(wrapper.findAll('.popup')).toHaveLength(1)
    expect(wrapper.findAll('.particle')).toHaveLength(0)
  })

  it('shows a popup and particles on heal', async () => {
    const wrapper = await mountSuspended(HealthChange, { props: { value: 50 } })

    await wrapper.setProps({ value: 60 })

    expect(wrapper.findAll('.popup')).toHaveLength(1)
    expect(wrapper.findAll('.particle').length).toBeGreaterThan(0)
  })
})
