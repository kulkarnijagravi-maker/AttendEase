let googleScriptPromise

export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id)
  }

  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true

      script.onload = () => {
        const identity = window.google?.accounts?.id
        if (!identity) {
          googleScriptPromise = null
          script.remove()
          reject(new Error('Google Sign-In could not be initialized.'))
          return
        }
        resolve(identity)
      }

      script.onerror = () => {
        googleScriptPromise = null
        script.remove()
        reject(new Error('Google Sign-In could not be loaded. Check your connection and retry.'))
      }

      document.head.appendChild(script)
    })
  }

  return googleScriptPromise
}
