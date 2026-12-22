import { describe, expect, it } from 'vitest'
import { largestFirst, queueReducer, sendable, stagedFiles } from './file-queue.js'
import { checkPicture } from './upload.js'

const picture = (name, extra) => ({ name, type: 'image/jpeg', size: 1000, ...extra })
const stage = (files, room = 8) =>
  stagedFiles(files, {
    room,
    check: (file) => checkPicture(file, 5000),
    makeId: (file) => file.name,
  })

describe('files chosen but not yet sent', () => {
  it('are checked at once, so a bad one says why before anything is uploaded', () => {
    const staged = stage([
      picture('good'),
      picture('big', { size: 9000 }),
      picture('doc', { type: 'application/pdf' }),
    ])
    expect(staged.map((item) => [item.id, item.status, item.problem])).toEqual([
      ['good', 'ready', null],
      ['big', 'refused', 'size'],
      ['doc', 'refused', 'type'],
    ])
    expect(sendable(staged).map((item) => item.id)).toEqual(['good'])
  })

  it('never go past the room there is', () => {
    expect(stage([picture('a'), picture('b')], 1)).toHaveLength(1)
    expect(stage([picture('a')], 0)).toEqual([])
  })

  it('keep a failed one to try again, and drop the ones removed', () => {
    const added = queueReducer([], { type: 'add', items: stage([picture('a'), picture('b')]) })
    const failed = queueReducer(added, {
      type: 'update',
      id: 'a',
      patch: { status: 'failed', problem: 'upload' },
    })
    expect(sendable(failed).map((item) => item.id)).toEqual(['a', 'b'])
    expect(queueReducer(failed, { type: 'remove', id: 'a' }).map((item) => item.id)).toEqual(['b'])
  })
})

describe('the order files are sent in', () => {
  it('starts with the biggest, which take longest', () => {
    const items = stage([
      picture('a', { size: 100 }),
      picture('b', { size: 900 }),
      picture('c', { size: 400 }),
    ])
    expect(largestFirst(items).map((item) => item.id)).toEqual(['b', 'c', 'a'])
  })
})
