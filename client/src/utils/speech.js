// Browser text-to-speech. Long text is split because Chrome cuts off long utterances.
export const primeSpeech = () => {
  // Some mobile browsers only allow speech that starts from a tap
  window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''))
}

export const speak = (text, voiceName) => {
  const synth = window.speechSynthesis
  if (!synth) return
  synth.cancel()
  const clean = text
    .replace(/```[\s\S]*?```/g, ' code block. ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_`>|]/g, '')
  const voice = synth.getVoices().find((v) => v.name === voiceName)
  const chunks = clean.match(/[^.!?।\n]{1,180}[.!?।\n]*/g) || []
  for (const chunk of chunks) {
    if (!chunk.trim()) continue
    const u = new SpeechSynthesisUtterance(chunk.trim())
    if (voice) u.voice = voice
    synth.speak(u)
  }
}
