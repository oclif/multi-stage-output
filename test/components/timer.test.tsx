import {config, expect} from 'chai'
import {render} from 'ink-testing-library'
import React from 'react'
import sinon from 'sinon'

import {Timer} from '../../src/components/timer.js'

config.truncateThreshold = 0

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

// Advance fake time in 10ms steps and let React render after each step.
async function advance(clock: sinon.SinonFakeTimers, ms: number): Promise<void> {
  for (let elapsed = 0; elapsed < ms; elapsed += 10) {
    clock.tick(Math.min(10, ms - elapsed))
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => {
      setImmediate(resolve)
    })
  }
}

describe('Timer', () => {
  it('renders a timer in milliseconds', async () => {
    const {lastFrame, unmount} = render(<Timer unit="ms" />)
    await sleep(100)
    unmount()
    // we can't reliably test the exact output, so we just check that it's not the initial value
    expect(lastFrame()).to.not.equal('0ms')
  })

  it('renders a timer in seconds', async () => {
    const {lastFrame, unmount} = render(<Timer unit="s" />)
    await sleep(100)
    unmount()
    // we can't reliably test the exact output, so we just check that it's not the initial value
    expect(lastFrame()).to.not.equal('0s')
  })

  describe('with fake timers', () => {
    let clock: sinon.SinonFakeTimers

    beforeEach(() => {
      clock = sinon.useFakeTimers({toFake: ['setInterval', 'clearInterval', 'Date']})
    })

    afterEach(() => {
      clock.restore()
    })

    it('renders a running ms timer every 80ms, not every 1ms', async () => {
      const {frames, unmount} = render(<Timer unit="ms" />)
      const before = frames.length
      await advance(clock, 1000)
      const rendersInOneSecond = frames.length - before
      unmount()
      expect(rendersInOneSecond).to.equal(12)
    })

    it('shows the exact time when stopped', async () => {
      const {lastFrame, rerender, unmount} = render(<Timer unit="ms" />)
      await advance(clock, 1234)
      rerender(<Timer isStopped unit="ms" />)
      await advance(clock, 1)
      const frame = lastFrame()
      unmount()
      expect(frame).to.equal('1.23s')
    })
  })
})
