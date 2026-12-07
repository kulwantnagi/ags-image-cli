<p align="center">
  <img src="ags-image-cli_logo.png" alt="AGS Image CLI" width="640">
</p>

<h1 align="center">AGS Image CLI</h1>

<p align="center">
  <strong>Generate, edit and upscale images from your terminal with one command.</strong><br>
  GPT Image 2.6, Nano Banana 2.1 and free GPT Image 2 on your ChatGPT plan, behind a single CLI.
</p>

<p align="center">
  Created by <a href="https://github.com/kulwantnagi"><strong>Kulwant Nagi</strong></a> for <strong>AI Growth Skool (AGS)</strong><br>
  <sub>A modified and updated version of <a href="https://github.com/paperfoot/nanaban-cli">paperfoot/nanaban-cli</a></sub>
</p>

<p align="center">
  <a href="https://github.com/kulwantnagi/ags-image-cli/stargazers"><img src="https://img.shields.io/github/stars/kulwantnagi/ags-image-cli?style=for-the-badge&logo=github&color=yellow" alt="GitHub stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node 20+">
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#models">Models</a> ·
  <a href="#authentication">Authentication</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#for-ai-agents-and-scripts">Agents and scripts</a>
</p>

---

## Gallery

Every image below came straight out of `ags-image-cli`, using the free ChatGPT route.

<table>
<tr>
<td align="center" width="50%">
<img src="examples/lighthouse_storm.png" width="100%"><br>
<sub><code>ags-image-cli "Cinematic wide shot of a lone lighthouse on a sea cliff during a thunderstorm, lightning splitting the sky, waves exploding against rocks, warm beam cutting through rain" --ar 16:9</code></sub>
</td>
<td align="center" width="50%">
<img src="examples/red_panda_watercolor.png" width="100%"><br>
<sub><code>ags-image-cli "Loose watercolor painting of a red panda reading a tiny book under a maple tree, paper texture, gentle washes"</code></sub>
</td>
</tr>
<tr>
<td align="center">
<img src="examples/isometric_desk.png" width="80%"><br>
<sub><code>ags-image-cli "Soft pastel isometric 3D render of a tiny cozy workshop desk, glowing laptop showing a terminal, potted plant, coffee mug, warm evening light"</code></sub>
</td>
<td align="center">
<img src="examples/visit_mars_poster.png" width="60%"><br>
<sub><code>ags-image-cli "Retro 1960s travel poster with bold flat shapes, a rocket over red desert dunes, large headline text that reads exactly \"VISIT MARS\" and small text \"Daily departures\"" --ar 2:3</code></sub>
</td>
</tr>
</table>

## Why AGS Image CLI

- **One command, one image.** Type a prompt, get a file in the current folder. No browser, no queue, no downloads.
- **Free images on ChatGPT Plus/Pro.** Sign in once with `codex login` and GPT Image 2 runs against your ChatGPT image quota, not a paid API balance.
- **The newest models.** OpenAI's GPT Image 2.6 (Sunburst and Flare) and Google's Nano Banana 2.1, up to true 4K.
- **It picks the route for you.** Ask for a size, aspect ratio or quality and it chooses a model and provider that can actually deliver it, preferring free over paid.
- **Built for scripts and AI agents.** stdout is only the file path. `--json` returns a structured result with measured dimensions and cost, and every error carries a fix-it hint.
- **Small and portable.** One npm package, or one standalone binary with no runtime needed.

## Install

**From source** (works today):

```bash
git clone https://github.com/kulwantnagi/ags-image-cli.git
cd ags-image-cli && npm install && npm link
```

**Standalone binary** (no Node needed):

```bash
# macOS (Apple Silicon)
curl -L https://github.com/kulwantnagi/ags-image-cli/releases/latest/download/ags-image-cli-darwin-arm64 -o ~/.local/bin/ags-image-cli && chmod +x ~/.local/bin/ags-image-cli
```

Builds also exist for macOS Intel (`darwin-x64`), Linux (`linux-x64`, `linux-arm64`) and Windows (`windows-x64.exe`).

**npm** (after the package is published; Node 20+):

```bash
npm install -g ags-image-cli
```

**Homebrew** (macOS and Linux):

```bash
brew tap kulwantnagi/tap
brew trust --formula kulwantnagi/tap/ags-image-cli   # newer Homebrew asks you to trust third-party taps
brew install kulwantnagi/tap/ags-image-cli
```

## Quick start

You only need **one** of these. Run `ags-image-cli auth` to see what is reachable.

**1. Free, with a ChatGPT Plus or Pro plan**

```bash
npm install -g @openai/codex     # if you don't have the Codex CLI yet
codex login                      # one-time browser sign-in
ags-image-cli "a fox in fresh snow at dawn"
```

**2. Newest OpenAI model (GPT Image 2.6)**

```bash
ags-image-cli auth set-openai sk-...      # key from platform.openai.com/api-keys
ags-image-cli "a fox in fresh snow at dawn" --model sunburst
```

**3. Google Nano Banana 2.1 (cheapest true 4K)**

```bash
ags-image-cli auth set AIza...            # key from aistudio.google.com/apikey
ags-image-cli "a fox in fresh snow at dawn" --size 4k
```

**4. One key for several models (OpenRouter)**

```bash
export OPENROUTER_API_KEY=sk-or-v1-...       # key from openrouter.ai/keys
ags-image-cli "a fox in fresh snow at dawn"
```

## Models

| Id | Model | Best for | Max size | ~Cost per image |
|----|-------|----------|----------|-----------------|
| `gpt-image-2.6` | GPT Image 2.6 Sunburst | OpenAI's flagship: precise edits, sharp text, quality up to `max` | 4K (3840×2160) | ~$0.20, worked out from token usage |
| `gpt-image-2.6-flare` | GPT Image 2.6 Flare | Faster, cheaper everyday GPT Image 2.6 | 4K | ~$0.10 (estimate) |
| `gpt-image-2` | GPT Image 2 | Great text rendering, PNG output, **free on ChatGPT** | ~1.6 MP free, 2K paid | **$0** on ChatGPT Plus/Pro |
| `nb2.1` | Nano Banana 2.1 (Gemini) | Google's newest: fast, cheap, true 4K, extreme ratios | 4K | $0.034 (1K) · $0.050 (2K) · $0.113 (4K) |
| `nb-lite` | Nano Banana 2 Lite (Gemini) | Quick drafts in bulk | 1K | $0.034 |

### Easy names

Names ignore case, spaces and punctuation, so `GPT Image`, `gpt-image` and `gptimage` all work.

| You type | You get |
|---|---|
| `sunburst`, `gpt-image-2.6`, `gpt-latest` | GPT Image 2.6 Sunburst |
| `flare` | GPT Image 2.6 Flare |
| `gpt`, `gpt image`, `openai`, `chatgpt` | GPT Image 2 (the free ChatGPT model) |
| `nb`, `nano banana`, `pro`, `flash`, `full`, `nb2` | Nano Banana 2.1 |
| `lite` | Nano Banana 2 Lite |

Leave `--model` off and the CLI picks for you.

### What each route can really deliver

- **The free ChatGPT route is capped at about 1.6 megapixels with quality fixed at low.** It ignores size requests, and its aspect ratio is steered through the prompt, so it is close but not exact. Ask for `--size 2k` or `4k` and the CLI skips it automatically.
- **The free route cannot run GPT Image 2.6.** It ignores the model setting, so 2.6 needs an OpenAI API key.
- **4K** comes from Nano Banana 2.1 with a Gemini key, or from GPT Image 2.6 with an OpenAI key. OpenRouter stops at 2K.
- **Gemini returns JPEG only; GPT Image returns PNG.** The saved file's extension always matches the real image format.

If nothing you have configured can deliver a request, the error names the exact key that would unlock it.

## Authentication

Any single source is enough. The CLI finds whatever is set up and routes on its own.

| Source | Unlocks | How to set it |
|--------|---------|---------------|
| `~/.codex/auth.json` | `gpt-image-2`, free | `codex login` |
| `OPENAI_API_KEY` or stored key | `gpt-image-2.6`, `gpt-image-2.6-flare` | `ags-image-cli auth set-openai <key>` |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` or stored key | `nb2.1` (to 4K), `nb-lite` | `ags-image-cli auth set <key>` |
| `OPENROUTER_API_KEY` or stored key | `nb2.1` (to 2K), `nb-lite`, `gpt-image-2` (2K) | `ags-image-cli auth set-openrouter <key>` |

Stored keys live in `~/.ags-image-cli/config.json` (readable only by you). Check them with:

```bash
ags-image-cli auth           # what is configured and which models it reaches
ags-image-cli auth --check   # test every key live, show OpenRouter credit, show Codex token expiry
```

**How routing works**

1. Providers are tried in this order: `gemini-direct`, `codex-oauth`, `openai-direct`, `openrouter`. Among routes that can all satisfy a request, free beats paid and cheaper beats pricier.
2. If a provider fails with a temporary error (rate limit, network, expired or rejected key), the CLI retries on the next one and lists each hop in `fallbacks`.
3. `--via <provider>` pins one provider and turns fallback off. Short names: `codex`, `gemini`, `openai`, `or`.

## Usage

```bash
ags-image-cli "prompt"                            # best model for your setup
ags-image-cli "prompt" -o hero.png                # choose the file name
ags-image-cli "prompt" --ar wide --size 4k        # 16:9 at 4K
ags-image-cli "prompt" --model sunburst --quality max
ags-image-cli "prompt" --model lite               # fastest, cheapest draft
ags-image-cli "prompt" --via codex                # force the free ChatGPT route
ags-image-cli "prompt" --neg "blurry, watermark"  # things to avoid
ags-image-cli "prompt" -r style.png               # reference image
ags-image-cli "prompt" --open                     # open it when done
```

### Flags

| Flag | What it does | Default |
|------|--------------|---------|
| `-o, --output <file>` | Output path | named from the prompt |
| `--ar <ratio>` | Aspect ratio (table below) | `1:1` |
| `--size <size>` | `1k`, `2k` or `4k`. Picks a route that can deliver it. | `1k` |
| `--quality <level>` | `low`, `medium`, `high`, `xhigh`, `max`. Medium and above skip the free route; `xhigh` and `max` are GPT Image 2.6 only. | model default |
| `--model <id>` | Any id or easy name from the tables above | automatic |
| `--via <provider>` | `codex-oauth`, `gemini-direct`, `openai-direct`, `openrouter` | automatic |
| `--neg <text>` | Negative prompt | |
| `-r, --ref <file...>` | Reference image(s) | |
| `--open` | Open in your image viewer | off |
| `--json` | Structured JSON output | off |
| `--quiet` | Hide progress output | off |

### Aspect ratios

| Ratio | Alias | Good for |
|-------|-------|----------|
| `1:1` | `square` | Avatars, icons, social posts |
| `16:9` | `wide` | Hero images, banners, wallpapers |
| `9:16` | `tall`, `story` | Phone wallpapers, stories, reels |
| `21:9` | `ultrawide` | Cinematic stills |
| `3:2` | `landscape` | Classic landscape photos |
| `2:3` | `portrait` | Portraits, posters, book covers |
| `4:3`, `3:4` | | Slides, displays |
| `5:4`, `4:5` | | Print, Instagram portrait |
| `1:4`, `4:1`, `1:8`, `8:1` | | Banners and strips (Nano Banana 2.1 only) |

### Edit an image

```bash
ags-image-cli edit photo.png "remove the background"
ags-image-cli edit sketch.png "turn this into a watercolor painting"
ags-image-cli edit product.png "place it on a marble counter" --ar wide
```

Without `--ar`, the result keeps the source image's shape.

### Reference images

```bash
ags-image-cli "a cozy reading nook" -r palette.jpg
ags-image-cli "product shot of a ceramic mug" -r brand_style.png
```

The model borrows the reference's colors, texture and style, which keeps a batch of images looking consistent.

### Upscale an image

```bash
ags-image-cli upscale photo.png                 # 2x with the best engine you have
ags-image-cli upscale photo.png --scale 4
ags-image-cli upscale photo.png --engine crisp
ags-image-cli upscale portrait.png --face-enhance
```

| Engine | What it is | Needs | ~Cost |
|--------|------------|-------|-------|
| `real-esrgan` | True super-resolution (Replicate) | `REPLICATE_API_TOKEN` | $0.002 |
| `crisp` | Recraft Crisp Upscale | `RECRAFT_API_TOKEN` | $0.004 |
| `rerender` | Regenerates the image at 2K/4K with `nb2.1`. Details can drift. | any generation key | model price |

`auto` prefers real super-resolution and only re-renders with a visible warning.

## For AI agents and scripts

`--json` returns one machine-readable object with no spinner or colors:

```bash
ags-image-cli "a red circle on white" --json
```

```json
{
  "status": "success",
  "file": "/Users/you/red_circle_white.png",
  "model": "gpt-image-2",
  "transport": "codex-oauth",
  "dimensions": { "width": 1254, "height": 1254 },
  "size_bytes": 1247283,
  "duration_ms": 21400,
  "cost_usd": 0,
  "aspect_fulfillment": "approximate"
}
```

- `dimensions` is measured from the saved image, never assumed.
- `cost_usd` of `0` means billed to your ChatGPT plan.
- Errors use the same shape with `code`, `message` and a `hint` that names the exact command or key to fix it.

Exit codes: `0` success · `1` temporary, retry · `2` setup problem, fix auth · `3` bad input, fix the command · `4` rate limited, wait.

Run `ags-image-cli agent-info` for the full manifest: every model, route, flag, error code and recovery step.

### Piping

stdout is only the file path, so it composes with other tools:

```bash
ags-image-cli "a cat astronaut" | xargs open
cat prompts.txt | while read -r p; do ags-image-cli "$p"; done
```

### Install the agent skill

```bash
ags-image-cli skill install   # teaches Claude Code, Codex and Gemini CLI when to use it
ags-image-cli skill status
```

### Environment variables

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY`, `OPENAI_BASE_URL` | OpenAI key and optional API base URL (proxies, gateways) |
| `GEMINI_API_KEY` / `GOOGLE_API_KEY` | Gemini key |
| `OPENROUTER_API_KEY` | OpenRouter key |
| `REPLICATE_API_TOKEN`, `RECRAFT_API_TOKEN` | Upscale engines |
| `AGS_IMAGE_CLI_CODEX_CARRIER` | Chat model the free route uses to call image generation (default `gpt-5.6-luna`) |
| `AGS_IMAGE_CLI_TIMEOUT_MS` | Request deadline in ms (default 240000) |
| `AGS_IMAGE_CLI_MAX_REF_BYTES` | Max size per reference image (default 20 MB) |

## File names

Your prompt becomes the file name: filler words are dropped and up to six words are kept.

```
"a fox in a snowy forest at dawn"  ->  fox_snowy_forest_dawn.png
```

Clashes get a number: `fox_snowy_forest_dawn_2.png`.

## Development

```bash
npm install
npm test                          # typecheck + test suite
./scripts/build-binaries.sh       # standalone binaries in dist/ (needs bun)
./scripts/bump-version.sh 8.0.1   # bump the version everywhere
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License and credits

[MIT](LICENSE). Created and maintained by **Kulwant Nagi** at **AI Growth Skool**. AGS stands for AI Growth Skool. This project is a modified and updated version of the original [nanaban-cli](https://github.com/paperfoot/nanaban-cli) by Boris Djordjevic and 199 Biotechnologies (MIT); their copyright notice is kept in [LICENSE](LICENSE).

AGS Image CLI is an independent project by AI Growth Skool. It is not affiliated with or endorsed by OpenAI or Google.
