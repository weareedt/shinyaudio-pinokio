module.exports = {
  requires: {
    bundle: "ai"
  },
  run: [
    // Download the ShinyAudio app code
    {
      when: "{{!exists('app')}}",
      method: "shell.run",
      params: {
        message: [
          "git clone https://github.com/weareedt/shinyaudio app",
        ]
      }
    },
    // Install the app packages. ClearerVoice pins numpy<2 / librosa 0.10.2, so use Python 3.11
    {
      method: "shell.run",
      params: {
        venv: "env",
        venv_python: "3.11",
        path: "app",
        message: [
          "uv pip install -r requirements.txt"
        ]
      }
    },
    // Install the right PyTorch build for this machine (NVIDIA / AMD / Mac / CPU)
    {
      method: "script.start",
      params: {
        uri: "torch.js",
        params: {
          venv: "env",
          path: "app",
        }
      }
    },
  ]
}
