const bassphatPlayers = document.querySelectorAll('.bassphat-demo audio, .bassphat-demo video');

for (const player of bassphatPlayers) {
  player.addEventListener('play', () => {
    for (const other of bassphatPlayers) {
      if (other !== player) other.pause();
    }
  });
}
