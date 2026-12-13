/** Hands a file to the browser to save, as if it had been a link to download. */
export function saveFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // Later, so the download has started before the file is let go.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
