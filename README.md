# ShinyAudio (Pinokio launcher)

One-click installer for [ShinyAudio](https://github.com/weareedt/shinyaudio): AI speech
cleanup that removes background noise, breaths, mouth clicks and harsh "s" sounds from
voice recordings (podcasts, voice-overs, interviews).

## What it does
- **Denoise** with a choice of AI models: MossFormer2 48k (default), Inworld Voice
  Isolator, DeepFilterNet3 (fast, good on CPU), MossFormerGAN 16k, FRCRN 16k, or None.
- **Extra cleanup** without AI: reduce breaths, remove mouth clicks, de-ess.
- **"What was removed"** track so you can check the model is not eating the voice.
- **Batch** tab for many files at once. Accepts audio and video (M4A, MP4, ...).
- The API endpoints below run both steps in one call.

## How to use
1. Click **Install** (downloads the app, Python packages and PyTorch; several GB).
2. Click **Start**, then **Open Web UI**.
3. Upload or record audio, pick a model, click **1 · AI denoise**. Listen to the result
   and to "what the AI removed".
4. Optional: turn on breaths / mouth clicks / de-ess and click **2 · Apply extra cleanup**.
   It works on the step 1 result without re-running the AI, so you can try settings
   quickly. Only need the cleanup? Skip step 1 and click step 2 directly.
5. Results are saved in `app/outputs`; use **Open outputs folder** in the menu.

Model weights download automatically the first time each model is used (Hugging Face /
GitHub) and are kept in `app/checkpoints`. **Reset** removes the installed packages
but keeps your outputs and the downloaded weights.

## API
The app is a Gradio app, so it can be called programmatically while it is running. Use
the URL shown by **Open Web UI** (for example `http://127.0.0.1:42003`).

Parameters, in order (the same for both endpoints, after the first one):
`audio`, `model`, `strength` (0-100), `normalize` (bool), `format` ("WAV" or "FLAC"),
`declick` (bool), `click_sensitivity` (0-100), `deess` (bool), `deess_amount` (0-100),
`breath` (bool), `breath_db` (0-40).

`model` must be one of the names in the app's model dropdown, for example
`"MossFormer2 48k (ClearerVoice) - default"` or
`"DeepFilterNet3 48k - fast, light (good on CPU)"`.

### Python
```python
# pip install gradio_client
from gradio_client import Client, handle_file

client = Client("http://127.0.0.1:42003")
clean, removed, status = client.predict(
    handle_file("noisy.wav"),
    "MossFormer2 48k (ClearerVoice) - default",
    100, True, "WAV",
    True, 50,      # mouth clicks
    True, 50,      # de-ess
    False, 20,     # breaths
    api_name="/denoise_single",
)
print(status, clean)
```

### JavaScript
```javascript
// npm install @gradio/client
import { Client, handle_file } from "@gradio/client";
import { readFile } from "node:fs/promises";

const client = await Client.connect("http://127.0.0.1:42003");
const audio = new Blob([await readFile("noisy.wav")]);
const result = await client.predict("/denoise_single", [
  handle_file(audio),
  "MossFormer2 48k (ClearerVoice) - default",
  100, true, "WAV",
  true, 50,
  true, 50,
  false, 20,
]);
console.log(result.data);
```

### Curl
```bash
URL=http://127.0.0.1:42003
# 1. upload the file
FILE=$(curl -s -F "files=@noisy.wav" $URL/gradio_api/upload | sed 's/\["\(.*\)"\]/\1/')
# 2. start the job
EVENT=$(curl -s -H "Content-Type: application/json" -X POST $URL/gradio_api/call/denoise_single \
  -d "{\"data\": [{\"path\": \"$FILE\", \"meta\": {\"_type\": \"gradio.FileData\"}}, \"MossFormer2 48k (ClearerVoice) - default\", 100, true, \"WAV\", true, 50, true, 50, false, 20]}" \
  | sed 's/.*"event_id":"\([^"]*\)".*/\1/')
# 3. read the result (streams until done)
curl -s -N $URL/gradio_api/call/denoise_single/$EVENT
```

Batch: use `api_name="/denoise_batch"` with a list of files as the first parameter.

## Credits
ShinyAudio is MIT-licensed. The models belong to their authors (ClearerVoice-Studio,
Inworld AI, DeepFilterNet) under their own licenses; see the app's
`THIRD_PARTY_NOTICES.md`.
