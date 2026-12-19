// Đọc tiếng Nhật bằng giọng có sẵn của trình duyệt (Web Speech API), không cần dịch vụ ngoài.
import { plainJp } from '../../shared/furigana.js';

export const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

let voice: SpeechSynthesisVoice | null = null;
let counter = 0;
let active: { id: number; done?: (finished: boolean) => void } | null = null;

function pickVoice() {
  const ja = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ja'));
  voice = ja.find((v) => /natural|online|google/i.test(v.name)) ?? ja[0] ?? null;
}

if (ttsSupported) {
  pickVoice();
  speechSynthesis.addEventListener('voiceschanged', pickVoice);
}

function finish(id: number, finished: boolean) {
  if (active?.id !== id) return;
  const done = active.done;
  active = null;
  done?.(finished);
}

/** Dừng câu đang đọc. Bên đang chờ câu đó được báo là bị ngắt (finished = false). */
export function stopSpeaking() {
  if (!ttsSupported) return;
  const interrupted = active;
  active = null;
  speechSynthesis.cancel();
  interrupted?.done?.(false);
}

/**
 * Đọc một câu tiếng Nhật (tự bỏ cú pháp furigana).
 * done(true) khi đọc xong; done(false) khi bị dừng hoặc bị câu khác chen vào.
 */
export function speak(text: string, rate = 0.9, done?: (finished: boolean) => void) {
  if (!ttsSupported) return;
  stopSpeaking();
  const id = ++counter;
  active = { id, done };
  const u = new SpeechSynthesisUtterance(plainJp(text));
  u.lang = 'ja-JP';
  if (voice) u.voice = voice;
  u.rate = rate;
  u.onend = () => finish(id, true);
  // Máy không có giọng tiếng Nhật: coi như đã đọc xong để luồng hội thoại không bị kẹt.
  u.onerror = (e) => finish(id, e.error !== 'canceled' && e.error !== 'interrupted');
  speechSynthesis.speak(u);
}
