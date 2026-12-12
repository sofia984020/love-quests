const phrases = {
  "Balcony piano": [
    60, 64, 67, 71, 69, 67, 64, 62, 60, 64, 67, 72, 71, 67, 64, 62,
  ],
  "Coast after dark": [
    57, 60, 64, 67, 62, 65, 69, 72, 60, 64, 67, 71, 59, 62, 65, 67,
  ],
};
export const radioStations = Object.keys(phrases);

export function roomRadio() {
  let audio;
  let timer;
  let master;

  function stop() {
    clearInterval(timer);
    if (master) {
      master.disconnect();
      master = undefined;
    }
  }

  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error("Radio audio isn’t available in this browser.");
    audio ??= new Audio();
    return audio.resume();
  }

  async function play(name) {
    stop();
    const ready = prepare();
    const output = audio.createGain();
    output.gain.value = 0.18;
    output.connect(audio.destination);
    master = output;
    await ready;
    if (master !== output) return;
    const notes = phrases[name];
    let step = 0;

    function tone(note, at, duration, volume) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.type = name === radioStations[0] ? "triangle" : "sine";
      oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
      envelope.gain.setValueAtTime(0.001, at);
      envelope.gain.exponentialRampToValueAtTime(volume, at + 0.045);
      envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
      oscillator.connect(envelope).connect(output);
      oscillator.start(at);
      oscillator.stop(at + duration + 0.02);
    }

    function beat() {
      const at = audio.currentTime + 0.025;
      tone(notes[step], at, 0.69, 0.22);
      if (step % 4 === 0) tone(notes[step] - 12, at, 1.2, 0.13);
      step = (step + 1) % notes.length;
    }
    beat();
    timer = setInterval(beat, 380);
  }
  return { play, stop, prepare };
}
