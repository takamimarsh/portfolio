# Takami Marsh portfolio

Open `index.html` in a browser or run `python3 -m http.server 8000` from this directory. The portfolio pages use relative links and can be deployed together to a static host without a build step.

## Project galleries

The WebP galleries and the composer audio are stored in `assets/projects/`. The portfolio runs independently of the original projects. The paths below identify the local source material used for the galleries.

| Project | Local source | Gallery material |
| --- | --- | --- |
| Touch Across Miles | `Developer/Projects/Toshizo/t-and-m` | USDZ assemblies rendered in Blender, original fit and print studies, iOS finish assets |
| Tsutsuura | `Developer/Projects/Toshizo/tsutsuura` | Original Japanese release artwork and demo screens |
| Ooki Grader | `Developer/Projects/Toshizo/upgraded-ooki-grader` | Fictional-record user guide screens and a rendered sample result sheet |
| NeuroForge | `Developer/Projects/Zacro Tech/NeuroForge` | Original iPhone simulator captures and fresh Today and Welcome screens |
| Osakikamijima Student Community | `Developer/Projects/Zacro Tech/ocs_app` and `archive/osakikamijima_community_site` | Flutter web screens with demo responses and original island photography |
| Wave-based neural networks | `iCloud Drive/Work/Zacro Tech/analog_nn` | Benchmark plots from the saved CSV and diagrams from the simulation code |
| Zacro Browser | `Developer/Projects/Zacro Tech/zacro_browser` | Native macOS 0.11 workspace, Peek and Space captures |
| Digidorm | `iCloud Drive/Work/Toshizo/Digidorm` | Desktop and mobile renders of the self-contained Japanese demo |
| Keepsake | `Developer/Projects/Zacro Tech/Private_Relationship_Notebook` | iPhone simulator captures with fictional people and commitments |
| Learning a handwriting style | `Developer/Projects/Personal/ai_ocr_gan` | Original digit rasters, eight saved classifiers run on 255 checked-in images, research paper extract |
| 800 m training planner | `Developer/Projects/Personal/800m` | Browser renders of the archived planner at `d1ca0014` |
| Traditional Music Composer | `Developer/Projects/Personal/traditional_music_composer` | Compiled C++ solver output, plus a phrase generated and synthesized by the Python companion |

## Engineering evidence and interactions

The Touch Across Miles enclosure page distinguishes the physical A5 fit reference from the straight-wall CAD revision. Its rail, pivot and detent views come from the original T&M assemblies. To regenerate the homepage turntable, use Blender 4.5’s Python module and Pillow and run `python render.py --source /path/to/straight-wall turntable`. The viewer loads the 24 camera positions on interaction.

The MNIST noise explorer uses `results/benchmark_digits.csv` from the analog network project. The handwriting inspector compares four checkpoints on ten selected 28 × 28 inputs, one from each digit class. On the featured 4, 5 and 8, only the ten-example writer-adapted model classified the sample correctly. It also read each of the seven additional examples correctly. The PNG filenames match the originals under `collected_dataset/<digit>/`. The aggregate counts come from all 255 images evaluated through the pipeline in `benchmark.py`. The composer tables contain compiled C++ solver results for a starting C, three reference pitches and both directions.

The software and research pages include responsive architecture diagrams alongside the corresponding implementation notes.

The homepage experience entry draws on the author’s [LinkedIn experience](https://www.linkedin.com/in/takami-marsh-376a83433/details/experience/) and [project descriptions](https://www.linkedin.com/in/takami-marsh-376a83433/details/projects/). Technical case studies link to source or display evidence from the local checkout.

The T&M pages use the app’s Bodoni Moda and Manrope fonts. Tsutsuura uses its bundled Kaisotai Next UP B. See the [Bodoni Moda license](assets/BodoniModa-OFL.txt), [Manrope license](assets/Manrope-OFL.txt), and [Kaisotai notice](assets/KaisotaiNotice.txt).
