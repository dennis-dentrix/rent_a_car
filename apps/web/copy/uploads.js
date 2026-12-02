// Choosing files, looking at them, and sending them: the same words wherever it is done.
export const uploads = {
  queue: 'Ready to upload',
  send: (n) => (n === 1 ? 'Upload 1 file' : `Upload ${n} files`),
  adding: 'Uploading',
  discard: (name) => `Do not upload ${name}`,
  progress: (name) => `Uploading ${name}`,
  count: (current, total) => `Uploading ${current} of ${total}`,
  stop: 'Stop uploading',
  stay: 'Keep this page open until every file is saved.',
  stages: {
    ready: () => 'Not uploaded yet',
    preparing: () => 'Getting ready',
    uploading: (percent) => `Uploading ${percent}%`,
    processing: () => 'Checking and saving',
  },
}
