type AudioStatusListener = (playingId: string | null, loadingId: string | null) => void;

class ClinicalAudioService {
  private audioCache = new Map<string, string>();
  private currentAudio: HTMLAudioElement | null = null;
  private playingId: string | null = null;
  private loadingId: string | null = null;
  private listeners = new Set<AudioStatusListener>();

  subscribe(listener: AudioStatusListener): () => void {
    this.listeners.add(listener);
    listener(this.playingId, this.loadingId);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.playingId, this.loadingId);
    }
  }

  stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.playingId = null;
    this.loadingId = null;
    this.notify();
  }

  private speakFallback(id: string, text: string, bcp47: string): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        this.playingId = null;
        this.notify();
        resolve();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47;
      utterance.rate = 0.9;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(bcp47.split('-')[0].toLowerCase()),
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      this.playingId = id;
      this.loadingId = null;
      this.notify();

      utterance.onend = () => {
        if (this.playingId === id) {
          this.playingId = null;
          this.notify();
        }
        resolve();
      };

      utterance.onerror = () => {
        if (this.playingId === id) {
          this.playingId = null;
          this.notify();
        }
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  async togglePlay(
    id: string,
    text: string,
    bcp47: string,
    languageName: string,
  ): Promise<{ usedFallback: boolean }> {
    if (this.playingId === id || this.loadingId === id) {
      this.stop();
      return { usedFallback: false };
    }

    this.stop();
    this.loadingId = id;
    this.notify();

    const cacheKey = `${bcp47}::${text}`;
    let audioSrc = this.audioCache.get(cacheKey);

    if (!audioSrc) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, bcp47, languageName }),
        });

        if (!res.ok) {
          throw new Error(`TTS HTTP ${res.status}`);
        }

        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };

        if (!data.audioBase64) {
          throw new Error('Empty audio payload');
        }

        audioSrc = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        this.audioCache.set(cacheKey, audioSrc);
      } catch {
        // Automatic browser Web Speech API fallback
        await this.speakFallback(id, text, bcp47);
        return { usedFallback: true };
      }
    }

    // Check if user cancelled while loading
    if (this.loadingId !== id) {
      return { usedFallback: false };
    }

    try {
      const audio = new Audio(audioSrc);
      this.currentAudio = audio;
      this.loadingId = null;
      this.playingId = id;
      this.notify();

      audio.onended = () => {
        if (this.playingId === id) {
          this.playingId = null;
          this.currentAudio = null;
          this.notify();
        }
      };

      audio.onerror = async () => {
        this.currentAudio = null;
        await this.speakFallback(id, text, bcp47);
      };

      await audio.play();
      return { usedFallback: false };
    } catch {
      await this.speakFallback(id, text, bcp47);
      return { usedFallback: true };
    }
  }
}

export const clinicalAudioService = new ClinicalAudioService();
