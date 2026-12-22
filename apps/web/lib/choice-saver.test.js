import { describe, expect, it } from 'vitest'
import { createChoiceSaver } from './choice-saver.js'

const recorder = (answers) => {
  const sent = []
  const send = async (ids) => {
    sent.push(ids)
    return answers.shift()
  }
  return { sent, send }
}

describe('saving choices the server takes whole', () => {
  it('keeps the first change when a second is made before it is saved', async () => {
    const { sent, send } = recorder([true, true])
    const save = createChoiceSaver([], send)
    await Promise.all([save('convoy', true), save('video_shoot', true)])
    expect(sent.at(-1)).toEqual(['convoy', 'video_shoot'])
  })

  it('leaves a refused change out of the next save', async () => {
    const { sent, send } = recorder([false, true])
    const save = createChoiceSaver(['self_drive'], send)
    await Promise.all([save('convoy', true), save('video_shoot', true)])
    expect(sent.at(-1)).toEqual(['self_drive', 'video_shoot'])
  })
})
