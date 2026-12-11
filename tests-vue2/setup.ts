import { afterEach } from 'vitest'

afterEach(() => {
  document.querySelectorAll('style').forEach((node) => {
    if (node.textContent?.includes('.flank-layout')) node.remove()
  })
  document.body.innerHTML = ''
})
