import { useEffect, useRef, useState } from 'react';
import { Check, Copy, FileAudio, Mic, Send, Square } from 'lucide-react';
import { MAX_AUDIO_BYTES } from '../utils/geminiLabLogic';

interface GeminiAudioStudioProps {
  onSendToChat?: (transcript: string) => void;
}

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read audio data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to encode audio file.'));
    reader.readAsDataURL(blob);
  });
}

export function GeminiAudioStudio({ onSendToChat }: GeminiAudioStudioProps) {
  const [recording, setRecording] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [transcript, setTranscript] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const setPreparedAudio = (blob: Blob, label: string) => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(blob);
    setAudioUrl(URL.createObjectURL(blob));
    setSourceLabel(label);
    setError(null);
  };

  const handleStartRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone capture is unavailable in this browser. Upload an audio file instead.');
      return;
    }

    setError(null);
    setTranscript('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecording(false);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size > 0) {
          setPreparedAudio(blob, 'Microphone recording');
        }
      };

      setElapsedSec(0);
      recorder.start();
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
    } catch {
      setError('Microphone permission denied or no audio input device found.');
    }
  };

  const handleStopRecording = () => {
    recorderRef.current?.stop();
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (file.size > MAX_AUDIO_BYTES) {
      setError('Selected file exceeds the 10 MB limit.');
      return;
    }
    setTranscript('');
    setPreparedAudio(file, file.name);
  };

  const handleTranscribe = async () => {
    if (!audioBlob || loading) return;
    setLoading(true);
    setError(null);

    try {
      const dataUrl = await blobToDataUrl(audioBlob);
      const response = await fetch('/api/gemini/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mimeType: audioBlob.type || 'audio/webm',
          audioBase64: dataUrl,
        }),
      });

      const data = (await response.json()) as { text?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error || `Transcription failed (${response.status}).`);
      }
      setTranscript(data.text ?? '');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to transcribe audio.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!transcript) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure cleanly
    }
  };

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8 space-y-6">
      <div className="border-b border-white/[0.08] pb-6">
        <h2 className="font-display text-xl font-semibold text-[#f4f4f0]">
          Audio Transcription Studio
        </h2>
        <p className="mt-1 text-xs text-[#a1a1aa]">
          Record directly from your microphone or upload an audio clip to transcribe speech with <strong className="text-[#f4f4f0]">gemini-3.5-transcribe</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3">
            {!recording ? (
              <button
                type="button"
                onClick={() => void handleStartRecording()}
                disabled={loading}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#f4f4f0] px-4 py-2.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                Start recording
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopRecording}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-amber-400/50 bg-amber-400/20 px-4 py-2.5 text-xs font-semibold text-amber-100 cursor-pointer whitespace-nowrap"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                Stop recording ({formatSeconds(elapsedSec)})
              </button>
            )}

            <label className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-white/[0.12] bg-[#111114] px-4 py-2.5 text-xs font-medium text-[#f4f4f0] transition-colors hover:border-white/30 cursor-pointer whitespace-nowrap">
              <FileAudio className="h-4 w-4 text-[#93c5fd]" aria-hidden="true" />
              Upload audio clip
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.webm,.ogg,.m4a"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
          </div>

          {recording && (
            <p className="font-mono text-xs text-amber-200">
              Live microphone stream active · {formatSeconds(elapsedSec)} elapsed
            </p>
          )}

          {audioUrl && audioBlob && (
            <div className="space-y-3 border-t border-white/[0.08] pt-4">
              <p className="text-xs text-[#a1a1aa]">
                Ready: <strong className="text-[#f4f4f0]">{sourceLabel}</strong>
                {' · '}
                {Math.max(1, Math.round(audioBlob.size / 1024))} KB
              </p>
              <audio controls src={audioUrl} className="w-full" />
              <button
                type="button"
                onClick={() => void handleTranscribe()}
                disabled={loading || recording}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#f4f4f0] px-4 py-2.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:opacity-45 cursor-pointer"
              >
                {loading ? 'Transcribing with gemini-3.5-transcribe...' : 'Transcribe audio'}
              </button>
            </div>
          )}

          {!audioUrl && !recording && (
            <p className="text-xs leading-relaxed text-[#71717a]">
              Supports live browser microphone capture as well as MP3, WAV, WebM, OGG, and M4A files up to 10 MB.
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-7 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#93c5fd]">
                Transcript Output · gemini-3.5-transcribe
              </span>
              {transcript && (
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a1a1aa] hover:text-[#f4f4f0] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy text
                    </>
                  )}
                </button>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100"
              >
                {error}
              </div>
            )}

            <div className="min-h-[160px] rounded-md border border-white/[0.08] bg-[#111114] p-4">
              {loading ? (
                <p className="text-xs text-[#93c5fd]">Processing audio waveform...</p>
              ) : transcript ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#f4f4f0]">
                  {transcript}
                </p>
              ) : (
                <p className="text-xs text-[#71717a]">
                  Record or upload an audio clip and select “Transcribe audio” to see the full text transcript here.
                </p>
              )}
            </div>
          </div>

          {transcript && onSendToChat && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onSendToChat(transcript)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-white/[0.16] bg-[#111114] px-4 py-2 text-xs font-semibold text-[#f4f4f0] transition-colors hover:border-white/35 cursor-pointer whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Send transcript to Gemini Chat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
