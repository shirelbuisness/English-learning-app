#!/usr/bin/env node
// Audio production workflow for the manifest in src/content/audio-manifest.json.
//
//   npm run audio -- status
//   npm run audio -- check [--release]
//   npm run audio -- replace <assetId> <inputFile> --source tts|human-recording
//        [--tool NAME --tool-version V --model M --voice-id V --speaker NAME --voice LABEL]
//        [--license "CC0-1.0 (speaker release)" --evidence URL_OR_LOCATION ...]
//   npm run audio -- review <assetId> --reviewer NAME --result approve|reject [--notes TEXT]
//   npm run audio -- approve <assetId>
//   npm run audio -- script --write                     (regenerates docs/audio-recording-script.md)
//   npm run audio -- import-recordings <recordings.zip|folder> --speaker NAME [--dry-run]
//        (finds 1-sounds.*, 2-letter-names.*, 3-words.*, splits each at pauses, checks counts,
//         imports as "generated"; options: --noise -38dB --min-silence 0.6 --accept-warnings
//         --segments-sounds "start-end,..." to give exact boundaries for one section)
//   npm run audio -- split <file> --section sounds|names|words [--dry-run] [--segments ...]
//   npm run audio -- review-sheet                        (writes audio-review/index.html)
//   npm run audio -- check --release --unit unit-1       (release check for Unit 1 only)
//   npm run audio -- import-dir <folder> --source human-recording --speaker NAME
//        --license "..." --evidence "..."   (imports every <assetId>.wav/.mp3/.m4a/.flac/.ogg found)
//
// replace: transcodes to mono 24 kHz MP3 (loudness-normalised, silence-trimmed) at the asset's
// EXISTING path, so content, the service-worker cache list and learner data need no changes.
// New audio always starts as "generated" (unreviewed). Only a named reviewer can mark it
// "reviewed", and only reviewed audio with license evidence can become "approved".
// Requires ffmpeg/ffprobe on PATH and Node with TypeScript type stripping (Node >= 22.18).
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AUDIO_FORMAT,
  expectedPath,
  hasLicenseEvidence,
  isReleaseEligible,
  releaseBlockers,
  statusCounts,
  validateAssetMetadata,
} from '../src/content/audioPolicy.ts';
import { RECORDING_SECTIONS, expectedOf, parseSegments, planSection, speechIntervals, unitOf, usageOf } from '../src/content/recordingPlan.ts';
import { units } from '../src/content/index.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'src/content/audio-manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const today = new Date().toISOString().slice(0, 10);

function save() {
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}

function asset(id) {
  const a = manifest.assets.find((x) => x.id === id);
  if (!a) fail(`Unknown asset id: ${id}`);
  return a;
}

function fail(msg) {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
}

function args(list) {
  const out = { _: [] };
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const val = list[i + 1] && !list[i + 1].startsWith('--') ? list[++i] : true;
      if (key === 'evidence') (out.evidence ??= []).push(val);
      else out[key] = val;
    } else out._.push(a);
  }
  return out;
}

function probe(file) {
  const json = execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], { encoding: 'utf8' });
  const info = JSON.parse(json);
  const s = info.streams?.find((x) => x.codec_type === 'audio');
  return { codec: s?.codec_name, channels: s?.channels, sampleRate: Number(s?.sample_rate), duration: Number(info.format?.duration) };
}

function fileProblems(a) {
  const file = join(root, 'public', a.path);
  if (!existsSync(file)) return [`${a.id}: file missing (public${a.path})`];
  let p;
  try {
    p = probe(file);
  } catch {
    return [`${a.id}: not a readable audio file`];
  }
  const problems = [];
  if (p.codec !== AUDIO_FORMAT.codec) problems.push(`${a.id}: codec ${p.codec}, expected ${AUDIO_FORMAT.codec}`);
  if (p.channels !== AUDIO_FORMAT.channels) problems.push(`${a.id}: ${p.channels} channels, expected mono`);
  if (!AUDIO_FORMAT.sampleRates.includes(p.sampleRate)) problems.push(`${a.id}: sample rate ${p.sampleRate}`);
  if (!(p.duration >= AUDIO_FORMAT.minSeconds && p.duration <= AUDIO_FORMAT.maxSeconds)) problems.push(`${a.id}: duration ${p.duration}s`);
  return problems;
}

const AUDIO_INPUT = ['.wav', '.mp3', '.m4a', '.flac', '.ogg'];

function replaceOne(id, input, o, { trim = true } = {}) {
  if (!existsSync(input)) fail(`input not found: ${input}`);
  if (o.source !== 'tts' && o.source !== 'human-recording') fail('--source must be tts or human-recording');
  const a = asset(id);
  if (a.path !== expectedPath(a.id)) fail(`${id}: manifest path is not the expected stable path`);
  const out = join(root, 'public', a.path);
  mkdirSync(dirname(out), { recursive: true });
  execFileSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', input,
    // trim leading/trailing silence, then normalise loudness for consistent playback
    '-af',
    (trim
      ? 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
      : '') + 'loudnorm=I=-18:TP=-2:LRA=7',
    '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k',
    '-metadata', `comment=${a.id} (${o.source})`, out,
  ]);
  a.source = {
    kind: o.source,
    ...(o.tool ? { tool: String(o.tool) } : {}),
    ...(o['tool-version'] ? { toolVersion: String(o['tool-version']) } : {}),
    ...(o.model ? { model: String(o.model) } : {}),
    ...(o['voice-id'] ? { voiceId: String(o['voice-id']) } : {}),
    ...(o.speaker ? { speaker: String(o.speaker) } : {}),
    createdOn: today,
  };
  if (o.voice) a.voice = String(o.voice);
  else if (a.voice === 'placeholder-tone') a.voice = o.source === 'tts' ? String(o['voice-id'] ?? 'tts') : String(o.speaker ?? 'human');
  if (o.license) a.license = { name: String(o.license), evidence: (o.evidence ?? []).map(String) };
  a.review = { status: 'generated' };
  const problems = [...validateAssetMetadata(a), ...fileProblems(a)];
  if (problems.length) fail(problems.join('; '));
}


// ---------- Section recordings (one phone file per section) ----------

const SECTION_FILE_EXT = ['.m4a', '.wav', '.mp3', '.aac', '.ogg', '.flac', '.3gp', '.amr', '.webm'];

function detectSpeech(file, noise, minSilence) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', `silencedetect=noise=${noise}:d=${minSilence}`, '-f', 'null', '-'], { encoding: 'utf8' });
  if (r.status !== 0) fail(`cannot read ${file}: ${r.stderr.split('\n').slice(-3).join(' ')}`);
  const duration = probe(file).duration;
  const silences = [];
  let open = null;
  for (const line of r.stderr.split('\n')) {
    const a = /silence_start: (-?[\d.]+)/.exec(line);
    const b = /silence_end: ([\d.]+)/.exec(line);
    if (a) open = Math.max(0, Number(a[1]));
    if (b && open !== null) {
      silences.push({ start: open, end: Number(b[1]) });
      open = null;
    }
  }
  if (open !== null) silences.push({ start: open, end: duration });
  return speechIntervals(silences, duration, 0.02);
}

/** Validates (and, unless dryRun, imports) one section recording. Returns true on success. */
function importSection(sectionId, file, o, { dryRun = false } = {}) {
  const section = RECORDING_SECTIONS.find((x) => x.id === sectionId);
  if (!section) fail(`unknown section ${sectionId} (sounds | names | words)`);
  const noise = String(o.noise ?? '-38dB');
  const minSilence = Number(o['min-silence'] ?? 0.6);
  const manual = o[`segments-${sectionId}`] ?? o.segments;
  const segments = manual ? parseSegments(String(manual)) : detectSpeech(file, noise, minSilence);
  const plan = planSection(section, segments, Number(o['min-gap'] ?? 0.8));

  console.log(`\n[${sectionId}] ${basename(file)} — ${segments.length} clip(s) detected, ${section.items.length} expected${manual ? ' (manual boundaries)' : ''}`);
  segments.forEach((sg, i) => {
    const a = plan.assignments[i];
    const label = a ? `${a.item.assetIds.join('+').padEnd(26)} "${a.item.say}"` : '';
    console.log(`  ${String(i + 1).padStart(2)}  ${sg.start.toFixed(2).padStart(7)}–${sg.end.toFixed(2).padEnd(7)} ${(sg.end - sg.start).toFixed(2)}s  ${label}${a?.warnings.length ? '  ⚠ ' + a.warnings.join('; ') : ''}`);
  });
  if (!plan.ok) {
    console.error(`  ✗ ${plan.error}`);
    console.error('    Fix: re-record this section, or adjust detection (--noise -45dB / --min-silence 0.4),');
    console.error(`    or give exact boundaries: --segments-${sectionId} "start-end,start-end,..." (times from the table above).`);
    return false;
  }
  if (plan.warnings.length && !o['accept-warnings']) {
    console.error('  ✗ Uncertain clips (see ⚠). Nothing imported for this section.');
    console.error(`    Listen to the file at those times. Then either re-record, give exact boundaries with --segments-${sectionId}, or re-run with --accept-warnings if the clips are right.`);
    return false;
  }
  if (dryRun) {
    console.log('  ✓ Ready to import (dry run, nothing changed).');
    return true;
  }
  const work = mkdtempSync(join(tmpdir(), `audio-${sectionId}-`));
  try {
    for (const a of plan.assignments) {
      const pad = a.item.kind === 'stop' ? 0.06 : 0.12;
      const cut = join(work, `${a.item.assetIds[0]}.wav`);
      execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, '-ss', String(Math.max(0, a.segment.start - pad)), '-to', String(a.segment.end + pad), cut]);
      for (const id of a.item.assetIds) {
        replaceOne(id, cut, { ...o, source: 'human-recording' }, { trim: a.item.kind !== 'stop' });
        if (a.item.assetIds.length > 1) asset(id).review.notes = `One recording shared by ${a.item.assetIds.join(' and ')} (same sound).`;
      }
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  save();
  console.log(`  ✓ Imported ${plan.assignments.reduce((n, a) => n + a.item.assetIds.length, 0)} clip(s) as "generated" (need review).`);
  return true;
}

function findSectionFiles(dir) {
  const found = {};
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      if (name.startsWith('.') || name === '__MACOSX') continue;
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (SECTION_FILE_EXT.includes(extname(name).toLowerCase())) {
        const base = basename(name, extname(name)).toLowerCase().trim();
        const section = RECORDING_SECTIONS.find((x) => x.fileBase === base);
        if (section) {
          if (found[section.id]) fail(`two files for section ${section.id}: ${found[section.id]} and ${full}`);
          found[section.id] = full;
        }
      }
    }
  };
  walk(dir);
  return found;
}

function loudness(file) {
  const vol = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const max = Number(/max_volume: (-?[\d.]+) dB/.exec(vol)?.[1] ?? NaN);
  const sil = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=noise=-45dB:d=0.25', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const lead = /silence_start: 0\b|silence_start: -?0\.0/.test(sil) ? Number(/silence_end: ([\d.]+)/.exec(sil)?.[1] ?? 0) : 0;
  return { max, lead };
}

function escapeHtml(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

const [command, ...rest] = process.argv.slice(2);
const opt = args(rest);

switch (command) {
  case 'status': {
    console.log(statusCounts(manifest.assets));
    for (const a of manifest.assets) console.log(`${a.review.status.padEnd(11)} ${a.source.kind.padEnd(15)} ${a.id}`);
    break;
  }
  case 'check': {
    // --unit unit-1: release check limited to that unit and the units before it.
    const upTo = opt.unit ? units.findIndex((u) => u.id === opt.unit) : units.length - 1;
    if (upTo < 0) fail(`unknown unit ${opt.unit}`);
    const inScope = new Set(units.slice(0, upTo + 1).map((u) => u.id));
    const scoped = manifest.assets.filter((a) => inScope.has(unitOf(a.id)));
    const problems = manifest.assets.flatMap((a) => [...validateAssetMetadata(a), ...fileProblems(a)]);
    const ids = manifest.assets.map((a) => a.id);
    if (new Set(ids).size !== ids.length) problems.push('duplicate asset ids');
    const counts = statusCounts(manifest.assets);
    console.log(`${manifest.assets.length} assets:`, counts);
    if (problems.length) {
      problems.forEach((p) => console.error(`  - ${p}`));
      fail(`${problems.length} audio problem(s)`);
    }
    if (opt.release) {
      const blockers = releaseBlockers(scoped);
      if (blockers.length) {
        blockers.slice(0, 50).forEach((b) => console.error(`  - ${b}`));
        fail(`Release blocked: ${blockers.length} of ${scoped.length} clips${opt.unit ? ` (up to ${opt.unit})` : ''} are not approved speech with license evidence.`);
      }
      console.log(`Release audio check passed: all ${scoped.length} clips${opt.unit ? ` up to ${opt.unit}` : ''} are approved with license evidence.`);
    } else console.log('Audio check passed (development: placeholders allowed).');
    break;
  }
  case 'replace': {
    const [id, input] = opt._;
    if (!id || !input) fail('usage: replace <assetId> <inputFile> --source tts|human-recording');
    replaceOne(id, input, opt);
    save();
    console.log(`${id}: replaced at public${asset(id).path}; status = generated (needs review)`);
    break;
  }
  case 'import-dir': {
    const [dir] = opt._;
    if (!dir || !existsSync(dir)) fail('usage: import-dir <folder> --source human-recording ...');
    const files = readdirSync(dir);
    let n = 0;
    for (const a of manifest.assets) {
      const file = files.find((f) => AUDIO_INPUT.some((ext) => f === `${a.id}${ext}`));
      if (!file) continue;
      replaceOne(a.id, join(dir, file), opt);
      n++;
      console.log(`${a.id} <- ${file}`);
    }
    const unknown = files.filter((f) => !manifest.assets.some((a) => AUDIO_INPUT.some((ext) => f === `${a.id}${ext}`)));
    save();
    console.log(`${n} clip(s) imported as "generated" (need review).`);
    if (unknown.length) console.log(`Ignored (no matching asset id): ${unknown.join(', ')}`);
    break;
  }
  case 'script': {
    const lines = [];
    const out = (l = '') => lines.push(l);
    out('# Recording script — Units 1–3 (General American English)');
    out();
    out('Three recordings, one per section. 41 things to say, which become all 42 clips. About 10–15 minutes.');
    out();
    out('## Before you start (once)');
    out();
    out('- **App:** iPhone *Voice Memos* or Android *Recorder* (Google) / *Samsung Voice Recorder*. Highest quality setting if offered (iPhone: Settings → Voice Memos → Audio Quality → Lossless). Any format is fine (m4a, wav, mp3).');
    out('- **Room:** small room with soft things (sofa, curtains, closet with clothes). Close windows; turn off fans, AC, TV, washing machine. Phone on silent / airplane mode.');
    out('- **Phone position:** on a table, microphone (bottom edge) pointing at your mouth, **about 20–30 cm (one hand-span) away**, slightly to the side so puffs of air on p/t/k do not hit it directly. Same position for all three recordings.');
    out('- **Voice:** calm, clear, natural speed. Same distance and loudness throughout. Say each item **once**.');
    out('- **Pauses:** after each item, stay silent for **about 2 seconds** (count "one-and, two-and" in your head). The importer finds clips by these pauses.');
    out();
    out('## Mistakes and retakes');
    out();
    out('- Wrong item, cough or noise: **stop the recording, delete it, and record that whole section again.** Sections are short (about 1 minute), and this keeps every clip mapped to the right ID.');
    out('- Do not say anything else in the recording (no "OK", no numbers). Start with 2 seconds of silence.');
    out();
    out('## Check before uploading (2 minutes)');
    out();
    out('Play each file once from start to end: every item audible, in the order below, no clipping/distortion, no background noise. Then:');
    out();
    out('1. Rename the three files exactly: `1-sounds`, `2-letter-names`, `3-words` (keep the phone\'s extension, e.g. `1-sounds.m4a`).');
    out('2. Put them in one folder, compress it to **one ZIP**, upload the ZIP here.');
    out();
    for (const section of RECORDING_SECTIONS) {
      out(`## File ${section.fileBase} — ${section.title}`);
      out();
      out('| # | Say | Asset ID(s) | How |');
      out('|---|---|---|---|');
      section.items.forEach((it, i) => out(`| ${i + 1} | **${it.say}** | ${it.assetIds.join(', ')} | ${it.guidance} |`));
      out();
    }
    out('Clips needed immediately for Unit 1 (first learner test): sounds 1, 2, 4, 5, 7, 8; letter names 1–6; words 1–6. Record everything anyway — it is the same session.');
    const text = lines.join('\n') + '\n';
    if (opt.write) {
      writeFileSync(join(root, 'docs/audio-recording-script.md'), text);
      console.log('Wrote docs/audio-recording-script.md');
    } else process.stdout.write(text);
    break;
  }
  case 'split': {
    const [file] = opt._;
    if (!file || !existsSync(file) || !opt.section) fail('usage: split <recording> --section sounds|names|words [--dry-run] [--segments "a-b,..."] [--accept-warnings]');
    if (!importSection(String(opt.section), file, opt, { dryRun: !!opt['dry-run'] })) process.exit(1);
    break;
  }
  case 'import-recordings': {
    const [input] = opt._;
    if (!input || !existsSync(input)) fail('usage: import-recordings <recordings.zip | folder> --speaker "Name" [--dry-run]');
    let dir = input;
    let temp;
    if (input.toLowerCase().endsWith('.zip')) {
      temp = mkdtempSync(join(tmpdir(), 'recordings-'));
      execFileSync('unzip', ['-qq', '-o', input, '-d', temp]);
      dir = temp;
    }
    try {
      const files = findSectionFiles(dir);
      const missing = RECORDING_SECTIONS.filter((x) => !files[x.id]).map((x) => x.fileBase);
      if (missing.length) console.log(`Not found (skipped): ${missing.join(', ')}`);
      const o = {
        speaker: 'Project owner',
        license: "Owner's own recording; all rights held by the owner",
        evidence: [`Recorded by the project owner on ${today} for this project (self-recorded; no third-party rights).`],
        ...opt,
      };
      // Validate every section first; import only sections that pass.
      const results = {};
      for (const sec of RECORDING_SECTIONS) if (files[sec.id]) results[sec.id] = importSection(sec.id, files[sec.id], o, { dryRun: true });
      if (!opt['dry-run']) {
        for (const sec of RECORDING_SECTIONS) if (results[sec.id]) results[sec.id] = importSection(sec.id, files[sec.id], o);
      }
      const failed = Object.entries(results).filter(([, ok]) => !ok).map(([id]) => id);
      console.log(`\n${opt['dry-run'] ? 'Dry run' : 'Import'} summary: ${Object.keys(results).length - failed.length} section(s) OK${failed.length ? `, FAILED: ${failed.join(', ')}` : ''}.`);
      if (!opt['dry-run']) console.log('Next: npm run audio -- review-sheet   (all imported clips are "generated" until a person reviews them)');
      if (failed.length || missing.length === RECORDING_SECTIONS.length) process.exitCode = 1;
    } finally {
      if (temp) rmSync(temp, { recursive: true, force: true });
    }
    break;
  }
  case 'review-sheet': {
    const outDir = join(root, 'audio-review');
    mkdirSync(outDir, { recursive: true });
    const rows = manifest.assets.map((a) => {
      const file = join(root, 'public', a.path);
      const flags = [...validateAssetMetadata(a), ...fileProblems(a)].map((p) => p.replace(`${a.id}: `, ''));
      let len = '';
      if (existsSync(file)) {
        const p = probe(file);
        len = `${p.duration.toFixed(2)} s`;
        const l = loudness(file);
        if (l.max >= -0.5) flags.push('possible clipping (peak at 0 dB)');
        if (l.lead > 0.3) flags.push(`${l.lead.toFixed(2)} s silence at start`);
        if (p.duration > 1.6 && a.contentType !== 'phoneme') flags.push('long clip: extra speech or split error?');
      }
      if (a.source.kind === 'placeholder') flags.push('placeholder tone — not speech');
      const rel = relative(outDir, file).split('\\').join('/');
      const v = existsSync(file) ? statSync(file).mtimeMs.toFixed(0) : '0';
      return { a, unit: unitOf(a.id) ?? '?', len, flags, src: `${rel}?v=${v}` };
    });
    const unitOrder = units.map((u) => u.id);
    rows.sort((x, y) => unitOrder.indexOf(x.unit) - unitOrder.indexOf(y.unit));
    const counts = statusCounts(manifest.assets);
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Audio review</title>
<style>body{font-family:system-ui,sans-serif;margin:24px;color:#0f172a}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbd5e1;padding:6px 8px;vertical-align:top;font-size:14px}th{background:#f1f5f9;text-align:left}
.flag{color:#b45309}.ok{color:#15803d}code{background:#f1f5f9;padding:1px 4px;border-radius:4px;font-size:12px}h2{margin-top:28px}.say{font-size:18px;font-weight:700}</style></head><body>
<h1>Audio review — ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC</h1>
<p>Status: ${escapeHtml(JSON.stringify(counts))}. Listen on headphones and on laptop speakers. For each clip check: correct sound/word; <b>no vowel after t/p/k/d/g</b>; correct vowel (/æ/ cat, /ɪ/ sit, /ɑ/ pot); name vs sound not mixed up; nothing cut off; no extra words; no noise or distortion; similar loudness to the others.</p>
<p>Record each decision in the terminal (approval is always a separate, explicit step):<br>
<code>npm run audio -- review &lt;id&gt; --reviewer "Name" --result approve</code> or <code>--result reject --notes "reason"</code>, then <code>npm run audio -- approve &lt;id&gt;</code>.</p>
${unitOrder
  .map((u) => {
    const unitRows = rows.filter((r) => r.unit === u);
    return `<h2>${escapeHtml(units.find((x) => x.id === u).titleHe)} (${u}) — ${unitRows.length} clips</h2><table><tr><th>Asset ID</th><th>Expected</th><th>Curriculum use</th><th>Listen</th><th>Length</th><th>Status</th><th>Automatic flags</th></tr>${unitRows
      .map(
        (r) => `<tr><td><code>${r.a.id}</code></td><td><span class="say">${escapeHtml(expectedOf(r.a.id))}</span>${r.a.ipa && !expectedOf(r.a.id).includes(r.a.ipa) ? ` ${escapeHtml(r.a.ipa)}` : ''}<br><small>${r.a.contentType}</small></td><td><small>${escapeHtml(usageOf(r.a))}</small></td><td><audio controls preload="none" src="${escapeHtml(r.src)}"></audio></td><td>${r.len}</td><td><b>${r.a.review.status}</b><br><small>${escapeHtml(r.a.source.kind)}${r.a.review.reviewer ? ` · ${escapeHtml(r.a.review.reviewer)}` : ''}</small></td><td>${r.flags.length ? r.flags.map((f) => `<div class="flag">⚠ ${escapeHtml(f)}</div>`).join('') : '<span class="ok">none</span>'}</td></tr>`,
      )
      .join('')}</table>`;
  })
  .join('')}
</body></html>`;
    writeFileSync(join(outDir, 'index.html'), html);
    console.log(`Wrote audio-review/index.html (${rows.length} clips). Open it in a browser (double-click the file).`);
    break;
  }
  case 'review': {
    const [id] = opt._;
    const a = asset(id);
    if (a.source.kind === 'placeholder') fail(`${id}: placeholder tones cannot be reviewed as speech`);
    if (!opt.reviewer || opt.reviewer === true) fail('--reviewer NAME is required');
    if (opt.result !== 'approve' && opt.result !== 'reject') fail('--result approve|reject');
    a.review = {
      status: opt.result === 'approve' ? 'reviewed' : 'rejected',
      reviewer: String(opt.reviewer),
      reviewedOn: today,
      ...(opt.notes ? { notes: String(opt.notes) } : {}),
    };
    save();
    console.log(`${id}: ${a.review.status} by ${a.review.reviewer}`);
    break;
  }
  case 'approve': {
    const [id] = opt._;
    const a = asset(id);
    if (a.review.status !== 'reviewed') fail(`${id}: only reviewed audio can be approved (status: ${a.review.status})`);
    if (!hasLicenseEvidence(a)) fail(`${id}: record license name and evidence first (replace --license ... --evidence ...)`);
    a.review.status = 'approved';
    if (!isReleaseEligible(a)) fail(`${id}: ${validateAssetMetadata(a).join('; ')}`);
    save();
    console.log(`${id}: approved for release`);
    break;
  }
  default:
    console.log('Commands: status | check [--release [--unit unit-1]] | import-recordings | split | review-sheet | script [--write] | replace | import-dir | review | approve');
    if (command) process.exit(1);
}
