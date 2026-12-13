/**
 * Browser-native speech synthesis (TTS) and Web Audio sound effects.
 * Using Web Speech + Web Audio avoids external .mp3 assets or API keys that can fail offline.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  // Reuse one AudioContext across clicks because browsers limit total active contexts.
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

function playNotes(
  notes: ReadonlyArray<{ freq: number; duration: number; delay: number; type?: OscillatorType }>,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const startTime = ctx.currentTime;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = note.type ?? "sine";
      osc.frequency.setValueAtTime(note.freq, startTime + note.delay);

      gain.gain.setValueAtTime(0.001, startTime + note.delay);
      gain.gain.exponentialRampToValueAtTime(0.14, startTime + note.delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + note.delay + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + note.delay);
      osc.stop(startTime + note.delay + note.duration + 0.02);
    }
  } catch {
    // Ignore audio errors silently if browser autoplay blocks sound.
  }
}

export function speakPhrase(text: string, languageCode = "fr-FR", enabled = true): void {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }

  try {
    const synth = window.speechSynthesis;
    // Cancel pending utterances so repeated clicks respond immediately without queueing.
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageCode;
    utterance.rate = 0.92;

    const voices = synth.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(languageCode.slice(0, 2).toLowerCase()),
    );
    if (matched) {
      utterance.voice = matched;
    }

    synth.speak(utterance);
  } catch {
    // Graceful no-op on browsers without speech voices installed.
  }
}

export function playFeedbackSound(
  kind: "success" | "error" | "complete",
  enabled = true,
): void {
  if (!enabled) return;

  if (kind === "success") {
    playNotes([
      { freq: 523.25, duration: 0.11, delay: 0 },
      { freq: 659.25, duration: 0.18, delay: 0.09 },
    ]);
    return;
  }

  if (kind === "error") {
    playNotes([
      { freq: 240, duration: 0.14, delay: 0, type: "triangle" },
      { freq: 185, duration: 0.22, delay: 0.11, type: "triangle" },
    ]);
    return;
  }

  playNotes([
    { freq: 523.25, duration: 0.1, delay: 0 },
    { freq: 659.25, duration: 0.1, delay: 0.09 },
    { freq: 783.99, duration: 0.1, delay: 0.18 },
    { freq: 1046.5, duration: 0.28, delay: 0.27 },
  ]);
}
