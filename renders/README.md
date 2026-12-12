# Render plates — Veldt Kestrel VK-7

Studio plates for the interactive engineering sheet in `src/`. Seven PNGs, committed
in full; the web build loads optimised JPEG copies from `src/assets/plates/`.

| File | Plate | What it is |
|---|---|---|
| `01-hero.png` | I | Hero three-quarter front, warm key, 50 mm |
| `02-transaxle.png` | II | Rear deck off: 7-speed transaxle, crown wheel, inboard dampers |
| `03-v12.png` | III | 60° flat-plane V12, Inconel headers at 1 050 °C |
| `04-cockpit.png` | IV | Monocoque cockpit, fixed seat, sequential lever |
| `05-brake.png` | V | 410 mm carbon-ceramic, 6-piston monobloc caliper |
| `06-gearset.png` | VI | The seven pairs laid out on the bench |
| `07-rear.png` | Interleaf | Rear three-quarter, wing at 68°, dark studio |

Regenerate the optimised copies with:

```sh
for f in renders/0*.png; do
  n=$(basename "$f" .png)
  convert "$f" -resize 1800x1800 -quality 84 -strip "src/assets/plates/${n}.jpg"
done
```
