module.exports = {
  daemon: true,
  run: [
    {
      method: "shell.run",
      params: {
        venv: "env",
        env: {
          // Mac: run ops that Apple GPU (MPS) lacks on the CPU instead of failing
          PYTORCH_ENABLE_MPS_FALLBACK: "1"
        },
        path: "app",
        message: [
          "python app.py --no-browser --port {{port}}",
        ],
        on: [{
          event: "/(http:\/\/[0-9.:]+)/",
          done: true
        }]
      }
    },
    {
      method: "local.set",
      params: {
        url: "{{input.event[1]}}"
      }
    }
  ]
}
