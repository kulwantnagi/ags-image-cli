import { writeFile, mkdir, access } from 'fs/promises';
import { join } from 'path';
import { homedir } from 'os';

// The canonical text lives in SKILL.md at the repo root; this constant is
// generated from it by scripts/sync-skill.mjs and asserted identical by the
// contract tests, so the installed skill can never drift from the documented one.
export const SKILL_CONTENT = `---
name: ags-image-cli
description: Generate, edit, upscale, or modify images from the terminal via the \`ags-image-cli\` CLI — use whenever the user asks to create, make, generate, render, draw, produce, design, edit, modify, upscale, enlarge, sharpen, or change an image, picture, photo, illustration, graphic, icon, logo, banner, hero, thumbnail, wallpaper, product shot, concept art, mockup, or visual. ags-image-cli is the CLI, not a model — it routes to GPT Image 2.6 Sunburst / Flare (OpenAI API), GPT Image 2 (free via Codex OAuth on ChatGPT Plus/Pro) and Nano Banana 2.1 / 2 Lite (Gemini), plus Real-ESRGAN / Recraft for true super-resolution upscaling. If the user says "nano banana", "gpt image", "sunburst", "flare", "lite", "pro", or "full", those are models ags-image-cli serves via --model, not different tools. Run \`ags-image-cli agent-info\` for the machine-readable manifest of every model, route, flag, and error code (including a per-code recovery map).
---

# ags-image-cli

\`\`\`bash
ags-image-cli "PROMPT"                          # generate (auto-names file, saves to CWD)
ags-image-cli "PROMPT" --ar 16:9 --size 4k      # true 4K — routes to a provider that can deliver it
ags-image-cli "PROMPT" --model sunburst         # newest OpenAI model (GPT Image 2.6, needs OPENAI_API_KEY)
ags-image-cli edit photo.png "add sunglasses"   # edit (keeps the source aspect ratio by default)
ags-image-cli upscale photo.png --scale 2       # real SR with REPLICATE_API_TOKEN/RECRAFT_API_TOKEN, else labeled re-render
ags-image-cli auth --check                      # live-validate keys, show credits
ags-image-cli agent-info                        # full capability manifest (use this)
\`\`\`

## Asking for a model

Names are matched ignoring case, spaces, and punctuation:

| You say | You get |
|---|---|
| \`sunburst\`, \`gpt-image-2.6\`, \`gpt-latest\` | GPT Image 2.6 Sunburst (newest OpenAI; \`OPENAI_API_KEY\`) |
| \`flare\` | GPT Image 2.6 Flare (faster, cheaper; \`OPENAI_API_KEY\`) |
| \`gpt\`, \`gpt image\`, \`openai\`, \`chatgpt\` | GPT Image 2 (the model the free ChatGPT/Codex route serves) |
| \`nb\`, \`nb2\`, \`nano banana\`, \`full\`, \`flash\`, \`pro\` | Nano Banana 2.1 (newest Gemini) |
| \`lite\` | Nano Banana 2 Lite |

Omit \`--model\` unless the user named one. The router picks for you.

## Getting high resolution — read this before planning a workaround

\`--size\` and \`--quality\` **select the route**. Ask for what you want and let the router
solve it; do not pre-emptively downgrade your request or design a crop/upscale pipeline.

- **\`--size\` omitted** → ~1K. Uses the free Codex route when available, at $0.
- **\`--size 2k\` / \`4k\`** → automatically moves to a provider that can actually deliver it.
  4K comes from Nano Banana 2.1 (Gemini key) or GPT Image 2.6 (3840×2160 at 16:9).
- The **free Codex route is hard-capped at ~1.57 megapixels with quality forced to low**,
  and its aspect ratio is prompt-steered, so it is approximate. It is excluded from 2K/4K
  requests before any network call. This is a provider ceiling, not a ags-image-cli limit — no
  flag raises it.
- If nothing configured can reach the requested size, the error names the exact credential
  that would unlock it. Add the key; don't fall back to upscaling.

\`upscale\` is for enlarging an image you already have. It is **not** the way to get a
high-resolution generation — ask for \`--size 4k\` in the first place.

## Reading the result

Pass \`--json\` for a structured envelope. Trust these fields:

- \`dimensions\` — **measured from the returned bytes**, never assumed. Check it.
- \`aspect_fulfillment\` — \`exact\`, or \`approximate\` when the frame was only prompt-steered.
- \`warnings\` — route caveats worth surfacing to the user.
- \`cost_usd\` — \`0\` means it was billed to a subscription, not that it was free of charge.

\`--quality xhigh\` and \`max\` exist only on GPT Image 2.6. Nano Banana 2.1 also takes the
extreme ratios \`1:4\`, \`4:1\`, \`1:8\`, \`8:1\`.

Gemini models return **JPEG only** (no Google API accepts PNG); GPT Image models return PNG.
ags-image-cli corrects the output file's extension to match the real bytes, so the path in
\`file\` may not be the extension you passed to \`-o\`.

Without \`--json\`, stdout is just the file path — compose with \`xargs\`, \`pbcopy\`, etc.
Exit codes: 0 ok · 1 transient (retry) · 2 config (fix auth) · 3 bad input (fix args) · 4 rate-limited (wait).
`;

interface SkillTarget {
  name: string;
  dir: string;
  file: string;
}

function getTargets(): SkillTarget[] {
  const home = homedir();
  return [
    { name: 'Claude', dir: join(home, '.claude', 'skills', 'ags-image-cli'), file: 'SKILL.md' },
    { name: 'Codex', dir: join(home, '.codex', 'skills', 'ags-image-cli'), file: 'SKILL.md' },
    { name: 'Gemini', dir: join(home, '.gemini', 'skills', 'ags-image-cli'), file: 'SKILL.md' },
  ];
}

export async function runSkillInstall(json: boolean): Promise<void> {
  const targets = getTargets();
  const results: { name: string; path: string; status: string }[] = [];

  for (const t of targets) {
    try {
      await mkdir(t.dir, { recursive: true });
      const fullPath = join(t.dir, t.file);
      await writeFile(fullPath, SKILL_CONTENT, 'utf-8');
      results.push({ name: t.name, path: fullPath, status: 'installed' });
    } catch (err) {
      results.push({ name: t.name, path: join(t.dir, t.file), status: `failed: ${(err as Error).message}` });
    }
  }

  const failed = results.filter(r => r.status !== 'installed');
  if (json) {
    const status = failed.length === 0 ? 'success' : failed.length === results.length ? 'error' : 'partial';
    process.stdout.write(JSON.stringify({ status, targets: results }) + '\n');
  } else {
    for (const r of results) {
      const icon = r.status === 'installed' ? '\u2713' : '\u2717';
      process.stderr.write(`${icon} ${r.name}: ${r.path}\n`);
    }
  }
  if (failed.length === results.length) process.exitCode = 2;
}

export async function runSkillStatus(json: boolean): Promise<void> {
  const targets = getTargets();
  const results: { name: string; path: string; installed: boolean }[] = [];

  for (const t of targets) {
    const fullPath = join(t.dir, t.file);
    const installed = await access(fullPath).then(() => true).catch(() => false);
    results.push({ name: t.name, path: fullPath, installed });
  }

  if (json) {
    process.stdout.write(JSON.stringify({ targets: results }) + '\n');
  } else {
    for (const r of results) {
      const icon = r.installed ? '\u2713' : '\u2717';
      process.stderr.write(`${icon} ${r.name}: ${r.path}\n`);
    }
  }
}
