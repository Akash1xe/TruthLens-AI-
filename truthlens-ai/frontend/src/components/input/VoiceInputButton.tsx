import { useEffect, useMemo, useRef, useState } from 'react'

type SpeechRecognitionConstructor = new () => SpeechRecognition

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean
    interimResults: boolean
    lang: string
    maxAlternatives: number
    onresult: ((event: SpeechRecognitionEvent) => void) | null
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
    onend: (() => void) | null
    start: () => void
    stop: () => void
  }

  interface SpeechRecognitionEvent {
    results: SpeechRecognitionResultList
  }

  interface SpeechRecognitionErrorEvent {
    error: string
  }
}

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void
  onError: (error: string) => void
  disabled: boolean
}

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Microphone permission denied. Allow microphone access and try again.',
  'no-speech': 'No speech detected. Please try again.',
  network: 'Network error during voice recognition.',
}

export function VoiceInputButton({ onTranscript, onError, disabled }: VoiceInputButtonProps) {
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [supportMessage, setSupportMessage] = useState<string | null>(null)
  const recognitionCtor = useMemo(() => window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null, [])

  useEffect(() => {
    if (!recognitionCtor) {
      setSupportMessage('Voice not supported in this browser. Use Chrome or Edge.')
      return
    }

    const recognition = new recognitionCtor()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognition.maxAlternatives = 1

    recognition.onresult = (event) => {
      const nextTranscript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join('')
      setTranscript(nextTranscript)
      const finalResult = event.results[event.results.length - 1]
      if (finalResult?.isFinal) {
        onTranscript(nextTranscript.trim())
        setIsListening(false)
      }
    }

    recognition.onerror = (event) => {
      onError(ERROR_MESSAGES[event.error] ?? 'Voice recognition failed.')
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    return () => recognition.stop()
  }, [recognitionCtor, onError, onTranscript])

  const toggleListening = () => {
    if (!recognitionRef.current || disabled) return
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      return
    }
    setTranscript('')
    setIsListening(true)
    recognitionRef.current.start()
  }

  if (supportMessage) {
    return <p className="text-sm text-amber-200">{supportMessage}</p>
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        className={`flex h-24 w-24 items-center justify-center rounded-full border text-sm font-semibold transition ${
          isListening
            ? 'animate-[pulse_1.6s_ease-in-out_infinite] border-red-400/50 bg-red-500/20 text-red-200'
            : 'border-amber-300/30 bg-black/25 text-[var(--text-primary)]'
        } disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {isListening ? 'Listening...' : 'Speak'}
      </button>
      <p className="text-sm text-[var(--text-muted)]">Speak your news headline or question</p>
      {transcript ? <p className="max-w-xl text-sm leading-6 text-[var(--text-primary)]">{transcript}</p> : null}
    </div>
  )
}
