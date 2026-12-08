// Removes the installed Python environment only.
// Keeps app/outputs (your cleaned audio) and app/checkpoints (downloaded model weights).
module.exports = {
  run: [{
    method: "fs.rm",
    params: {
      path: "app/env"
    }
  }]
}
