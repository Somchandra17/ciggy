# ciggy.

a collection of cigarettes i’ve tried so far.

[![Ciggy shelf with Diamond Lotus selected, its five-star rating, and the surrounding pack spines](docs/shelf.jpg)](https://ciggy.somm.tf/)

[Download the Blender scene](https://github.com/Somchandra17/ciggy/raw/main/blender/Packs.blend) · 51 packs with embedded textures. Open in Blender 5.3 and press Space to play the rotation. The website uses the separate assets in `public/`.

### Browse the collection

[Open the shelf](https://ciggy.somm.tf/). Use the arrow keys to browse, Space to flip, or Grid to jump to a pack.

### Run locally

Serve `public/` with any static HTTP server.

Edit `public/ratings.js` by pack ID. Values are objects with an optional numeric `rating` (0 through 10), `country` and `variant`. Missing ratings are distinct from zero. Run `node --test` before pushing.

Images include personal photos, reference imagery and reconstructed panels. Selected historical Indian packaging references: Johns Hopkins TPackSS. Reconstructed surfaces are illustrative, not facsimiles. Inter Tight is distributed under the SIL Open Font License. GSAP retains its vendor license notice.

### Historical Indian packs (2016)

Six cropped panels per pack from Johns Hopkins TPackSS. King’s Blue uses the historical Honeydew Smooth artwork, not a verified modern edition.

- [B&H Blue Gold (Benson Lights)](https://tpackss.globaltobaccocontrol.org/pack-search/pack/10728/benson-hedges-india-w2-01)
- [Gold Flake King’s Blue (Honeydew Smooth, 2016)](https://tpackss.globaltobaccocontrol.org/pack-search/pack/10742/gold-flake-india-w2-02)
- [Gold Flake Filter](https://tpackss.globaltobaccocontrol.org/pack-search/pack/10690/gold-flake-india-w2-07)
