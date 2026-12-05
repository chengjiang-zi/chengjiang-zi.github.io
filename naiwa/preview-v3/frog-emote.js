/* Frame times follow game/frog_emotes.gd and the original 8 fps atlas. */
export class FrogEmote {
  constructor(audio, now = () => performance.now()) {
    this.audio = audio;
    this.now = now;
    this.startAt = null;
    this.pressedAt = null;
    this.extended = false;
    this.startedOnPress = false;
  }

  press() {
    this.pressedAt = this.now();
    this.startedOnPress = this.startAt === null;
    if (this.startedOnPress) this.start();
  }

  start() {
    this.startAt = this.now();
    this.extended = false;
    this.audio.currentTime = 2.5;
    const playback = this.audio.play();
    if (playback && playback.catch) playback.catch(() => {});
  }

  release() {
    if (this.pressedAt === null) return;
    if (this.now() - this.pressedAt >= 3000) {
      if (this.startAt !== null) this.extended = true;
    } else if (!this.startedOnPress) {
      this.stop();
    }
    this.pressedAt = null;
  }

  cancel() {
    if (this.pressedAt !== null && this.startedOnPress && !this.extended) this.stop();
    this.pressedAt = null;
  }

  stop() {
    this.startAt = null;
    this.extended = false;
    this.audio.pause();
  }

  frame() {
    const now = this.now();
    if (this.pressedAt !== null && now - this.pressedAt >= 3000 && this.startAt !== null) {
      this.extended = true;
    }
    if (this.startAt === null) return 0;
    const seconds = 2.5 + (now - this.startAt) / 1000;
    if (seconds >= (this.extended ? 17.5 : 12)) {
      this.stop();
      return 0;
    }
    return Math.min(139, Math.floor(seconds * 8));
  }
}

export function drawFrogFrame(context, atlas, frame, x, y, width, height) {
  const cell = atlas.width / 14;
  context.drawImage(atlas, (frame % 14) * cell, Math.floor(frame / 14) * cell,
    cell, cell, x, y, width, height);
}
