/* Text-to-speech via the browser's Web Speech API. */
(function (global) {
  'use strict';
  const App = (global.App = global.App || {});
  const synth = global.speechSynthesis || null;
  let voice = null;

  function pickVoice() {
    if (!synth) return;
    const voices = synth.getVoices();
    voice =
      voices.find((v) => v.lang === 'en-US' && /natural|google|microsoft/i.test(v.name)) ||
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang === 'en-GB') ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null;
  }

  if (synth) {
    pickVoice();
    if ('onvoiceschanged' in synth) synth.addEventListener('voiceschanged', pickVoice);
  }

  App.tts = {
    supported: !!synth,
    /** speed: 'normal' | 'slow' */
    speak(text, speed) {
      if (!synth) {
        App.util.toast('הדפדפן הזה לא תומך בהקראה', 'error');
        return;
      }
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'en-US';
      if (voice) u.voice = voice;
      u.rate = speed === 'slow' ? 0.6 : 0.95;
      synth.speak(u);
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
