# AGX Simulation Demo

**Contact control and composite learning on a hydraulic manipulator** · [中文](README.md)

Two studies use a three-joint hydraulic arm. The first asks what happens at the tool as the surface changes. The second asks what the controller can still learn when the reference stops moving.

**Each study has its own interactive page.** Select a preview to open its replay directly.

| 01 · Hydraulic cleaning | 02 · Composite learning |
| --- | --- |
| [![Drum approaching the wall transition](cleaning/preview.jpg)](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/?lang=en) | [![Learning during the reference dwell](composite/preview.jpg)](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/?lang=en) |
| **Task performance** · Wall contact, a curved transition and particle removal. | **Control mechanism** · Unloaded records, dwell, contact equilibrium and stiffness selection. |
| Normal load stayed between **905.49 and 912.52 N** during a 1.2 m sweep. | Held-out torque prediction RMS fell from **0.1353 to 0.00759 N·m** during a 1.6 s dwell. |
| **[Open cleaning replay ↗](https://boboboom-pyu.github.io/AGX-Simulation-Demo/cleaning/?lang=en)** · [Study notes](cleaning/README.md) | **[Open learning replay ↗](https://boboboom-pyu.github.io/AGX-Simulation-Demo/composite/?lang=en)** · [Study notes](composite/README.md) |

**Try two moments.** At 10.25 s in the cleaning run, compare load and tangential error as the surface turns. At 2.4–4.0 s in the learning run, compare predictions with the history term enabled and disabled. The studies use different settings. Compare outcomes within each case.

## Viewing the simulations

The two previews open separate English 3D replays. Share either link on its own. The [study directory](https://boboboom-pyu.github.io/AGX-Simulation-Demo/?lang=en) lists both studies.

For offline use, select **Code → Download ZIP** and extract the entire archive. Open `cleaning/index.html` for the three cleaning cases or `composite/index.html` for the four learning and control cases. The root `index.html` is a directory. Keep the shared `assets/` folder in place.

Use the timeline to examine the arm, joints and synchronized signals. Select **Video charts** for clips with event markers. Clips retain their original annotations and include speed changes.

Values reported in the study notes come from full simulation logs. The cleaning viewer interpolates sampled signals. Its CSV exports contain display values. The browser replays existing runs without installing AGX or running a solver.

## Research access

Public files include simplified display meshes, sampled signals, displayed parameter values, vector figures, seven clips, two reels and browser code. [Request access](https://github.com/Boboboom-pyu/AGX-Simulation-Demo/issues/new?template=access.yml) to a specific solver project, controller implementation, model or full dataset. The maintainer reviews requests individually. **Issues are public.** Do not post contact details, credentials or unpublished results. If Issues are disabled, use your existing research contact with the maintainer.

The manuscripts, AGX binaries and licenses are excluded.
