'use client'

import { useRef } from 'react'
import { DOCUMENT_CONTENT_TYPES, MAX_DOCUMENT_FILES } from '@carvo/shared'
import Button from '@/components/Button'
import FileQueue from '@/components/FileQueue'
import { copy } from '@/copy/en'
import { checkDocument, uploadDocument } from '@/lib/document-upload'
import { useFileQueue } from '@/lib/use-file-queue'

const text = copy.trip

/**
 * Choose one or several files for a document (such as both sides of a licence), look them over, then send them.
 */
export default function DocumentUpload({ bookingId, type, label }) {
  const input = useRef(null)
  const queue = useFileQueue({
    check: checkDocument,
    send: (file, onStage, signal) => uploadDocument(file, { bookingId, type, onStage, signal }),
  })
  const choose = (event) => {
    queue.add([...event.target.files], MAX_DOCUMENT_FILES)
    event.target.value = ''
  }
  return (
    <div className="flex flex-col items-end gap-3 [&:has(section)]:w-full [&:has(section)]:items-stretch">
      <input
        ref={input}
        type="file"
        multiple
        accept={DOCUMENT_CONTENT_TYPES.join(',')}
        onChange={choose}
        className="hidden"
        aria-label={`${label}: ${text.tasks[type]}`}
      />
      <Button
        type="button"
        variant="tonal"
        size="compact"
        disabled={queue.isBusy}
        onClick={() => input.current.click()}
      >
        {label}
      </Button>
      <FileQueue queue={queue} errors={text.errors} />
    </div>
  )
}
