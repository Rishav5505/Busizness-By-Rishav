/* Passes the sound of the microphone to the page in small pieces */
registerProcessor('ear', class extends AudioWorkletProcessor {
  constructor() { super(); this.box = new Float32Array(1024); this.n = 0; }
  process(inputs) { const x = inputs[0][0]; if (x) for (let i = 0; i < x.length; i++) { this.box[this.n++] = x[i]; if (this.n === this.box.length) { this.port.postMessage(this.box.slice()); this.n = 0; } } return true; }
});
