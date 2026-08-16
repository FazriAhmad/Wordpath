export function speakJapanese(text: string, rate = 0.85): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = rate;
    utter.onend = () => resolve();
    utter.onerror = () => resolve();

    const voices = window.speechSynthesis.getVoices();
    const ja = voices.find((v) => v.lang.startsWith('ja'));
    if (ja) utter.voice = ja;

    window.speechSynthesis.speak(utter);
  });
}

export function preloadVoices(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }
}

export async function startSpeechRecognition(
  onResult: (transcript: string, confidence: number) => void,
  onError: (msg: string) => void
): Promise<() => void> {
  const SR =
    (window as unknown as { SpeechRecognition?: new () => SpeechRecognition; webkitSpeechRecognition?: new () => SpeechRecognition })
      .SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition }).webkitSpeechRecognition;

  if (!SR) {
    onError('Speech recognition not supported in this browser');
    return () => {};
  }

  const recognition = new SR();
  recognition.lang = 'ja-JP';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const result = event.results[0][0];
    onResult(result.transcript, result.confidence);
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    onError(event.error || 'Recognition error');
  };

  recognition.start();

  return () => {
    try {
      recognition.stop();
    } catch {
      /* ignore */
    }
  };
}

// Minimal SpeechRecognition types for TS
interface SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}
