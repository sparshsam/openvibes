# Evidence, research leads and licensing

Historical research at cd02c1b. The correlated v1 stream initialization was replaced in algorithm 2. See Audio.md for current evidence.

## Evidence boundaries

The owner supplied the audiovisual direction and named inspiration. No separate study corpus or source measurements accompanied this review. Treat claims about other products, generation methods and performance as unverified. No proprietary binaries, assets, interface reproductions, REA installation or generation services were used.

Independent findings are limited to the [repository review](Architecture.md), [numerical probes](Audio.md), archive comparisons and the standards records below. Rendering proposals and quality thresholds are hypotheses. The following public references are leads for future design validation, not device compatibility evidence.

- [Web Audio specification](https://www.w3.org/TR/webaudio/) and [AudioWorkletProcessor](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletProcessor/process) for block lifetime and scheduling.
- [Animation callbacks](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) and [page visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) for hidden rendering behavior.
- [Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas), [WebGL practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) and [WebGPU](https://www.w3.org/TR/webgpu/) for surface, memory and capability trade-offs.

Open questions include whether the shifted noise streams have audible effects, whether a one-second anchor suffices for perceived coherence, which devices need a still fallback, whether Canvas compositing can meet measured energy targets and whether users need deterministic session replay beyond portable settings.

## Kovina alignment

> **Historical licensing record.** The licensing review in this section and the next predates the current Kovina licensing policy and is retained for traceability. Under [LICENSING_POLICY](https://github.com/sparshsam/kovina/blob/main/standards/process/LICENSING_POLICY.md) v1.0.0 (effective 2027-01-01), public applications use GPL-3.0-only. OpenVibes is licensed under GPL-3.0-only; see [LICENSE](../LICENSE) and [NOTICE](../NOTICE).

Reviewed the [standards index](https://github.com/sparshsam/kovina/tree/main/standards) on the default branch. Git blob prefixes identify the reviewed texts, not a project-wide revision. KOVINA_MANIFESTO (65b6e6a), BRAND_GUIDELINES (e71f474), DOCUMENTATION_STANDARD (edb2d13) and PROJECT_STRUCTURE_STANDARD (16807f9) all allow AGPLv3 or MIT. The AGPL example header in the index does not mandate relicensing. PWA_STANDARD (5e8dc5a) calls for skipWaiting on installation. Retain the documented waiting policy pending ecosystem review. Gallery imagery remains owner-controlled.

## Stewardship choice (historical)

| Question                      | [MIT](../LICENSE)                                                                                  | [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.en.html)                                                                                                                                                                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Access and participation      | Short permissive grant, easy reuse and integration. Contributors cannot require improvements back. | Preserves access to covered changes under reciprocal terms. Compatibility review can deter some integrations.                                                                                                                                                                       |
| Commercial and derivative use | Commercial reuse and closed derivatives allowed with required notices.                             | Commercial use allowed. Distribution of covered derivatives entails corresponding source and copyleft obligations. Separate works require case-specific review.                                                                                                                     |
| Hosted modifications          | No network source obligation.                                                                      | Section 13 requires a prominent corresponding-source offer to remote users interacting with a modified program over a network. Browser-delivered code can also trigger ordinary distribution obligations. A static host does not automatically make every separate service covered. |
| Long-term fit                 | Fits local, inspectable tools and reuse in native adapters. Accepts proprietary forks.             | Stronger reciprocity if hosted derivatives become central. Requires source distribution practices and dependency and contribution rights review.                                                                                                                                    |

**Historical recommendation — retain MIT (superseded).** At the time of this research the product was a static, local instrument. Portable algorithms and low-friction contributions are immediate benefits. Revisit reciprocity before accepting community algorithm submissions or introducing a hosted service. Define separate terms for user-created configurations and artwork. Prior MIT grants remain available. Any new licensing decision requires rights review and explicit owner approval. This is an engineering assessment, not legal advice. **Superseded:** under Kovina LICENSING_POLICY v1.0.0, OpenVibes is licensed GPL-3.0-only (see [LICENSE](../LICENSE) and [NOTICE](../NOTICE)); the MIT option above is no longer the project license.
