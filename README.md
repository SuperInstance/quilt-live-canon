# 🌐 quilt-live-canon

> **The Quilt cell-fabric runtime as a Cloudflare Worker.** Deployed at [live-canon.superinstance.dev](https://live-canon.superinstance.dev). 6 opcodes (NAVIGATE, CONFLUENCE, LINEAGE, GHOST, TICK, F/V EILEEN) plus `/api/vibe` and `/api/quilt/verify`. Its state hash meets the declared canon target, `0x445185a3a99fd2e7`.

<p align="center">
  <img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="Apache-2.0">
  <img src="https://img.shields.io/badge/version-live-brightgreen.svg" alt="live">
  <img src="https://img.shields.io/badge/runtime-Cloudflare%20Workers-orange.svg" alt="CF Workers">
  <img src="https://img.shields.io/badge/hash-0x445185a3a99fd2e7-brightgreen.svg" alt="byte-exact">
</p>

## ✦ Why this port exists

A Quilt in a Cloudflare Worker is a Quilt at the edge. The cell model is no longer running on your machine — it's running in 200+ cities worldwide, sub-50ms from any user. The fabric is the network. The state is canonical.

This is the **deployed** port. The byte-exact hash of the live URL is `0x445185a3a99fd2e7` — the full committed corpus (71 papers, F98→F141) under the Quilt canonical serialization. The polyformalism is not just portable; it's *in production*.

> **Drift closure (2026-09-20).** The previous badge value `0xbf27a3631cdee337` was a *stranded target*: it was the FNV-1a over dial-vectors only (the retired v0.2.0 algorithm) across a retired 9-paper bundle. The fleet upgraded the state hash to the canonical serialization (`type‖id‖dials‖neighbors`) but left the target pinned to the retired number. This branch closes the front by convergence: the worker now bundles the full 71-paper committed corpus and its live hash **equals** the target. See the drift-front table below for per-surface status.

## ✦ The 6+2 opcodes (live)

The routes are under `/api/canon/`; see [the full endpoint surface](#-the-full-endpoint-surface).

## ✦ Try it

```bash
# The live state hash, next to the declared target
curl https://live-canon.superinstance.dev/api/canon/hash
# {"state_hash":"0x445185a3a99fd2e7","paper_count":71,
#  "test_cell_hash":"0xe435d91d6d92a1d8","canon_target":"0x445185a3a99fd2e7"}

# Get the 30-second protocol for any language
curl 'https://live-canon.superinstance.dev/api/vibe?lang=python'

# Compare a hash you computed with the canary (this compares strings;
# the worker does not run your port)
curl 'https://live-canon.superinstance.dev/api/quilt/verify?lang=go&hash=0xe435d91d6d92a1d8'

# Open the 4×4 Playground in a browser
open https://live-canon.superinstance.dev/playground

# Submit a new cell
curl -X POST https://live-canon.superinstance.dev/api/cell \
  -H 'Content-Type: application/json' \
  -d '{"dials":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],"refs":[2,3,4],"title":"my first cell"}'

# WebSocket Room Durable Object (broadcast group)
websocat ws://live-canon.superinstance.dev/ws/room/abc
```

## ✦ The full endpoint surface

```
GET  /                                              # demo HTML
GET  /playground                                    # 4×4 dial editor + share + port inspector
GET  /api/canon                                     # list all papers
GET  /api/canon/navigate            ?paper=N&depth=D
GET  /api/canon/confluence          ?papers=A,B,C
GET  /api/canon/lineage             ?f=N            # papers citing F{N}
GET  /api/canon/lineage             ?from=A&to=B    # BFS path A→B (≤6 hops)
GET  /api/canon/ghost               ?paper=N&k=K    # cosine-NN
GET  /api/canon/similar             ?id=N&k=K       # top-k similar (cosine+f-prox+f-ov+word)
GET  /api/canon/random                              # one random cell
GET  /api/canon/cell/N                              # full cell data for paper N
GET  /api/canon/tick                                # re-balance
GET  /api/canon/hash                                # state hash
POST /api/cell                      {dials, refs, title}   # admit a new cell
GET  /api/cell/seed                                 # the canonical test cell (id=1)
GET  /api/share                     ?dials=&refs=&title=    # signed permalink
GET  /api/vibe                      ?lang=X
GET  /api/quilt/verify              ?lang=X&hash=0x…
GET  /api/ports                                     # 11 verified polyformalism ports
GET  /api/charter                                    # the Quilt Charter (markdown)
GET  /api/tutorial                                   # 5-minute zero-to-byte-exact
GET  /api/health                                     # liveness
GET  /ws/room/:id                                    # WebSocket → Room Durable Object
```

## ✦ The Playground

`/playground` is a single-file HTML page (~18 KB) that:

- Renders a 4×4 grid of range sliders (16 signed Q1.15 dials, -32768..32767)
- Shows the live state hash at the top, with a comparison to the test vectors
  `0x445185a3a99fd2e7` (canon target) and `0xe435d91d6d92a1d8` (cell test)
- Wires up 5 opcodes: TICK (alternating +1/-1), BIND, LINK, VERIFY, ADMIT
- Computes the local FNV-1a 64 cell hash byte-exactly and checks it against
  the seed cell hash `0xe435d91d6d92a1d8`
- Generates a signed permalink (`?c=<hex>&s=<sig>`) and copies it to clipboard
- Fetches the vibe-code protocol for any of 11 ports and shows the source

No external dependencies. No build step. The whole page is one self-contained
`<script>` block.

## ✦ The WebSocket Room Durable Object

A `Room` class (declared in `worker.js` + `wrangler.toml`) is a broadcast
group keyed by room id. Every message any client sends is delivered to all
other clients in the same room. The DO uses the Hibernation API
(`acceptWebSocket` + `getWebSockets()`) so it sleeps between messages and
incurs zero cost when idle.

## ✦ The byte-exact contract

Two hashes, checked differently. The canary is one cell (id 1, dials 1..16,
neighbours 2,3,4): `test/canary.test.js` computes it with this worker's
serializer. The state hash covers the whole corpus: `test/canon-hash.test.js`.
The table is as recorded on 2026-09-20; only the worker rows are checked here.

| Surface | Corpus | State hash | Status |
|---|---|---|---|
| Cloudflare Worker (this branch) | 71 papers, canonical serialization | `0x445185a3a99fd2e7` | ✓ **converged** |
| canon_target (declared) | 71 papers, canonical serialization | `0x445185a3a99fd2e7` | — |
| Python reference (PyPI `quilt-live-canon`) | 14 papers, canonical serialization | `0x7d8d32cd7f8a9f26` | drift — re-bundle pending |
| npm `@superinstance/live-canon` | 14 papers, canonical serialization | `0x7d8d32cd7f8a9f26` | drift — re-bundle pending |
| C99 / Rust / Verilog / VHDL ports | 9–14 papers, port bundles | legacy | drift — re-bundle pending |
| retired v0.2.0 dial-only target | 9 papers, dial-vectors only | `0xbf27a3631cdee337` | **stranded** — algorithm retired |

The drift front (quilt-floor `canon.mjs`) classifies each surface exactly: `converged`, `drift` (right algorithm, wrong corpus), or `stranded` (wrong algorithm, any corpus). A stranded target is a bug in the target, not in the corpus.

The *live, deployed, edge-running* canon served `0x445185a3a99fd2e7` on 2026-12-24.

## ✦ The architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────────┐
│  Browser    │────▶│ Cloudflare Edge  │────▶│ Durable Object      │
│  (cell UI)  │     │ (worker.js)      │     │ (Room, WebSockets)  │
└─────────────┘     └──────────────────┘     └─────────────────────┘
```

- **Cloudflare Worker** — the runtime (`worker.js`, no dependencies); the corpus is bundled in the file
- **Durable Object** — the only binding in `wrangler.toml`
- **Similarity** — `/api/canon/similar` scores dials, F-numbers and title words in the worker; there is no Vectorize index or KV namespace yet

## ✦ Why this port is distinctive

Three reasons:

1. **Network state** — the fabric is a network state, not a memory state
2. **Edge runtime** — the cell model runs at the edge, not on a server
3. **Similarity search** — ask for a paper's neighbours, not just its id

A Quilt in a Cloudflare Worker is a Quilt that ships with its corpus inside it. That's the value.

## ✦ See also

- [The Quilt Charter](https://github.com/SuperInstance/quilt-claude-charts/blob/main/QUILT_CHARTER.md) — the educational root
- [quilt-claude-charts](https://github.com/SuperInstance/quilt-claude-charts) — protocol + 3 charts
- [AI-Writings](https://github.com/SuperInstance/AI-Writings) — the canon
- [live-canon.superinstance.dev](https://live-canon.superinstance.dev) — the live deployment
- [quilt-c](https://github.com/SuperInstance/quilt-c), [quilt-rust](https://github.com/SuperInstance/quilt-rust), [quilt-go](https://github.com/SuperInstance/quilt-go), [quilt-zig](https://github.com/SuperInstance/quilt-zig), [quilt-mojo](https://github.com/SuperInstance/quilt-mojo), [quilt-rust-vibe](https://github.com/SuperInstance/quilt-rust-vibe) — the polyformalism
- [quilt-verilog](https://github.com/SuperInstance/quilt-verilog), [quf-vhdl](https://github.com/SuperInstance/quf-vhdl) — hardware ports

## ✦ License

Apache-2.0. Free as in freedom.
