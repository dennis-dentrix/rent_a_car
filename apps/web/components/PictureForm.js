'use client'

import { attempt } from '@/lib/attempt'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import Alert from '@/components/Alert'
import Avatar from '@/components/Avatar'
import Button from '@/components/Button'

/** Sending and removing the picture, with what the screen needs to say about it: busy, or what went wrong. */
function usePictureActions({ text, upload, remove: removePicture, afterChange }) {
  const router = useRouter()
  const input = useRef(null)
  const [state, setState] = useState({ isBusy: false, error: '' })

  const finish = (error = '') => {
    setState({ isBusy: false, error })
    if (error) return
    afterChange?.()
    router.refresh()
  }

  const choose = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    setState({ isBusy: true, error: '' })
    const result = await attempt(() => upload(file), { error: 'upload' })
    input.current.value = ''
    // A picture the server would not save comes with its reason (it may have failed the automatic check).
    const reason = result.error === 'save' && result.message
    finish(result.error ? reason || text.errors[result.error] : '')
  }

  const remove = async () => {
    setState({ isBusy: true, error: '' })
    const result = await attempt(removePicture)
    finish(result.error ? text.errors.remove : '')
  }

  return { input, state, choose, remove }
}

function buttonLabel(text, { isBusy, hasPicture }) {
  if (isBusy) return text.working
  return hasPicture ? text.change : text.add
}

/**
 * A picture with a button to choose another and one to remove it. Choosing sends it at once: there is nothing else to
 * fill in. The old picture stays until the new one is saved. `text` is the screen's words (`picture`, `add`, `change`,
 * `remove`, `working`, `pictureHelper`, `errors`); `upload(file)` and `remove()` resolve to { error } when they fail.
 */
export default function PictureForm({ text, name, src, size = 80, ...actions }) {
  const { input, state, choose, remove } = usePictureActions({ text, ...actions })
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-headline">{text.picture}</h2>
      {state.error && <Alert tone="error" title={state.error} />}
      <div className="flex items-center gap-4">
        <Avatar name={name} src={src} size={size} />
        <div className="flex flex-col items-start gap-2">
          <Button
            type="button"
            variant="tonal"
            size="compact"
            isLoading={state.isBusy}
            onClick={() => input.current.click()}
          >
            {buttonLabel(text, { isBusy: state.isBusy, hasPicture: Boolean(src) })}
          </Button>
          {src && !state.isBusy && (
            <Button type="button" variant="plain" size="compact" onClick={remove}>
              {text.remove}
            </Button>
          )}
        </div>
      </div>
      <p className="text-footnote text-label-2">{text.pictureHelper}</p>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-label={text.add}
        onChange={choose}
      />
    </section>
  )
}
