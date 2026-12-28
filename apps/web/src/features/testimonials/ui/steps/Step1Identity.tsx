import { useRef } from 'react'
import { Camera } from 'lucide-react'
import type { WizardData } from '../types'
import ReviewPhoto from '../ReviewPhoto'

interface Step1Props {
  data: Pick<WizardData, 'name' | 'role' | 'avatar'>
  onUpdate: (patch: Partial<WizardData>) => void
}

export default function Step1Identity({ data, onUpdate }: Step1Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => onUpdate({ avatar: reader.result as string })
    reader.readAsDataURL(file)
  }

  return (
    <>
      <div>
        <h2>On fait les présentations</h2>
        <p className="soft-note">Ton nom et ta photo accompagneront tes mots.</p>
      </div>
      <div className="review-who">
        <div className="review-who__photo">
          <ReviewPhoto name={data.name} avatar={data.avatar} />
          <button type="button" aria-label="Changer ma photo" onClick={() => fileInputRef.current?.click()}>
            <Camera aria-hidden="true" />
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={event => handleFile(event.target.files?.[0])} />
        </div>
        <p>
          <b>{data.name}</b>
          <small>Le nom de ton compte</small>
        </p>
      </div>
      <label>
        Ton métier ou ton entreprise
        <input
          type="text"
          className="soft-field"
          placeholder="Coordinatrice associative"
          value={data.role ?? ''}
          onChange={event => onUpdate({ role: event.target.value })}
        />
        <small>Si tu en as envie</small>
      </label>
    </>
  )
}
