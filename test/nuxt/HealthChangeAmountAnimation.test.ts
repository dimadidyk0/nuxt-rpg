import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import HealthChangeAmountAnimation from '~/components/Health/Change/AmountAnimation/index.vue'

async function mountWithValue(value: number) {
  return mountSuspended(HealthChangeAmountAnimation, { props: { value } })
}

function getDrift(style: string | undefined) {
  const match = style?.match(/--drift:\s*(-?[\d.e-]+)px/)
  return match ? Number(match[1]) : NaN
}

describe('HealthChangeAmountAnimation', () => {
  it('renders no popups initially', async () => {
    const wrapper = await mountWithValue(100)

    expect(wrapper.findAll('.popup')).toHaveLength(0)
  })

  it('shows a red damage popup when value decreases', async () => {
    const wrapper = await mountWithValue(100)

    await wrapper.setProps({ value: 95 })

    const popup = wrapper.get('.popup')
    expect(popup.text()).toBe('-5')
    expect(popup.classes()).toContain('damage')
    expect(popup.classes()).not.toContain('heal')
  })

  it('shows a green heal popup with a plus sign when value increases', async () => {
    const wrapper = await mountWithValue(50)

    await wrapper.setProps({ value: 60 })

    const popup = wrapper.get('.popup')
    expect(popup.text()).toBe('+10')
    expect(popup.classes()).toContain('heal')
    expect(popup.classes()).not.toContain('damage')
  })

  it('does not show a popup when value stays the same', async () => {
    const wrapper = await mountWithValue(100)

    await wrapper.setProps({ value: 100 })

    expect(wrapper.findAll('.popup')).toHaveLength(0)
  })

  it('stacks a popup for every change', async () => {
    const wrapper = await mountWithValue(100)

    await wrapper.setProps({ value: 90 })
    await wrapper.setProps({ value: 85 })
    await wrapper.setProps({ value: 100 })

    expect(wrapper.findAll('.popup').map((popup) => popup.text())).toEqual(['-10', '-5', '+15'])
  })

  it('removes a popup when its animation ends', async () => {
    const wrapper = await mountWithValue(100)

    await wrapper.setProps({ value: 90 })
    await wrapper.setProps({ value: 80 })

    const [first] = wrapper.findAll('.popup')
    await first!.trigger('animationend')

    expect(wrapper.findAll('.popup').map((popup) => popup.text())).toEqual(['-10'])
  })

  describe('drift', () => {
    it('goes straight for the first popup (0°)', async () => {
      const wrapper = await mountWithValue(100)

      await wrapper.setProps({ value: 90 })

      expect(getDrift(wrapper.get('.popup').attributes('style'))).toBeCloseTo(0)
    })

    it('uses the angle by popup order and the heal rise distance', async () => {
      const wrapper = await mountWithValue(100)

      await wrapper.setProps({ value: 90 })
      await wrapper.setProps({ value: 100 })

      const popup = wrapper.findAll('.popup')[1]!
      expect(getDrift(popup.attributes('style'))).toBeCloseTo(Math.tan(Math.PI / 6) * 60)
    })

    it('uses the damage fall distance for damage popups', async () => {
      const wrapper = await mountWithValue(100)

      await wrapper.setProps({ value: 99 })
      await wrapper.setProps({ value: 98 })
      await wrapper.setProps({ value: 97 })
      await wrapper.setProps({ value: 96 })

      const popup = wrapper.findAll('.popup')[3]!
      expect(getDrift(popup.attributes('style'))).toBeCloseTo(40)
    })

    it('goes in both directions', async () => {
      const wrapper = await mountWithValue(100)

      for (let value = 99; value >= 95; value--) {
        await wrapper.setProps({ value })
      }

      const drifts = wrapper.findAll('.popup').map((popup) => getDrift(popup.attributes('style')))
      expect(drifts.some((drift) => drift > 0)).toBe(true)
      expect(drifts.some((drift) => drift < 0)).toBe(true)
    })

    it('stays within ±45°', async () => {
      const wrapper = await mountWithValue(1000)

      for (let value = 999; value >= 976; value--) {
        await wrapper.setProps({ value })
      }

      const drifts = wrapper.findAll('.popup').map((popup) => getDrift(popup.attributes('style')))
      expect(drifts).toHaveLength(24)
      drifts.forEach((drift) => expect(Math.abs(drift)).toBeLessThanOrEqual(40 + 1e-9))
    })

    it('repeats the pattern after every 12 popups', async () => {
      const wrapper = await mountWithValue(1000)

      for (let value = 999; value >= 976; value--) {
        await wrapper.setProps({ value })
      }

      const drifts = wrapper.findAll('.popup').map((popup) => getDrift(popup.attributes('style')))
      expect(drifts.slice(12)).toEqual(drifts.slice(0, 12))
    })
  })
})
