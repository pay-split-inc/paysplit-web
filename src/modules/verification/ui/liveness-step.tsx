import { useEffect, useRef, useState } from 'react'
import { fromApi } from '@/shared/errors/form-errors'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { type Verification, useSubmitSelfie } from '../application/kyc'

const problems: Record<string, string> = {
  not_live:
    "That didn't look like a live photo. Face the camera yourself in good light, not a screen or a printed picture.",
  no_match: "That face didn't match the photo on record for your number. Try again in better light.",
}

/** A selfie from the camera, or from a file when there's no camera to use. */
export function LivenessStep({ kyc }: { kyc: Verification }) {
  const submit = useSubmitSelfie()
  const video = useRef<HTMLVideoElement>(null)
  const [camera, setCamera] = useState<'starting' | 'on' | 'none'>(() =>
    // Missing on plain-http sites and in old browsers.
    'getUserMedia' in (navigator.mediaDevices ?? {}) ? 'starting' : 'none',
  )
  const [formError, setFormError] = useState<string>()

  useEffect(() => {
    let stream: MediaStream | undefined
    let stopped = false
    const media = navigator.mediaDevices
    if (!media || !('getUserMedia' in media)) return
    media
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 } }, audio: false })
      .then((found) => {
        stream = found
        if (stopped || !video.current) return found.getTracks().forEach((track) => track.stop())
        video.current.srcObject = found
        setCamera('on')
      })
      .catch(() => setCamera('none'))
    // The camera light goes off as soon as the step is left.
    return () => {
      stopped = true
      for (const track of stream?.getTracks() ?? []) track.stop()
    }
  }, [])

  async function send(image: string) {
    setFormError(undefined)
    try {
      await submit.mutateAsync(image)
    } catch (error) {
      setFormError(fromApi(error).form ?? fromApi(error).fields.image)
    }
  }

  function takeShot() {
    const element = video.current
    if (!element || element.videoWidth === 0) return
    const canvas = document.createElement('canvas')
    canvas.width = element.videoWidth
    canvas.height = element.videoHeight
    canvas.getContext('2d')?.drawImage(element, 0, 0)
    void send(canvas.toDataURL('image/jpeg', 0.85))
  }

  function fromFile(file: File | undefined) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => void send(String(reader.result))
    reader.readAsDataURL(file)
  }

  const upload = (
    <input
        type="file"
        accept="image/jpeg,image/png"
        capture="user"
        className="sr-only"
        onChange={(event) => {
          fromFile(event.target.files?.[0])
          event.target.value = '' // so the same photo can be chosen again
        }}
      />
  )
  const problem = kyc.problem ? problems[kyc.problem] : undefined
  return (
    <div className="flex h-full flex-col gap-5">
      <div>
        <h2 className="text-2xl font-medium">Biometric Liveness Verification</h2>
        <p className="mt-1 text-muted">Ensure you are in good lighting. Look directly into the camera frame.</p>
      </div>
      <Alert>{formError}</Alert>
      {problem && (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
          {problem} {kyc.selfie_tries_left} {kyc.selfie_tries_left === 1 ? 'try' : 'tries'} left.
        </p>
      )}
      {camera === 'none' ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line p-8 text-center">
          <p className="text-muted">
            We can't use your camera. Allow camera access and reload, or take a selfie and upload it.
          </p>
          <label className="cursor-pointer rounded-lg border border-line px-4 py-2.5 font-medium hover:bg-gray-50">
            Upload a selfie
            {upload}
          </label>
        </div>
      ) : (
        <div className="grid place-items-center overflow-hidden rounded-xl bg-gray-100 py-6">
          <div className="size-56 overflow-hidden rounded-full border-4 border-green-600">
            {/* The user's own face, mirrored as in a mirror. */}
            <video ref={video} autoPlay playsInline muted className="size-full scale-x-[-1] object-cover" aria-label="Your camera" />
          </div>
          <p className="mt-3 text-sm font-medium">Position your face inside the oval</p>
        </div>
      )}
      {camera !== 'none' && (
        <div className="mt-auto flex flex-col gap-3">
          <Button onClick={takeShot} busy={submit.isPending} disabled={camera !== 'on'}>
            Take shot
          </Button>
          {/* For a camera that never starts, such as when the permission prompt is ignored. */}
          <label className="cursor-pointer self-center text-sm text-muted underline underline-offset-2 hover:text-ink">
            Upload a photo instead
            {upload}
          </label>
        </div>
      )}
      {submit.isPending && camera === 'none' && (
        <p role="status" className="text-center text-muted">
          Checking your photo…
        </p>
      )}
    </div>
  )
}
