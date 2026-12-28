# riscVisualizer documentation

[Interactive lab](https://abdulrahman-111.github.io/riscVisualizer/) · [Technical manual](../website/riscVisualizer.pdf) · [Code signing and privacy](signing.md)

The [website](../website/) contains the interactive lessons, full guide, five guided labs and a four-part [benchmark study](https://abdulrahman-111.github.io/riscVisualizer/#/methods/1). Use the [clock comparison](https://abdulrahman-111.github.io/riscVisualizer/#/clocks/1) to explore the timing assumptions.

## Preview the site

Open [website/index.html](../website/index.html) in a browser. You can copy the entire `website/` folder to another computer. No build tools are required.

For a local HTTP preview, run this command from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory website
```

| Location | Contents |
| --- | --- |
| [website/index.html](../website/index.html) | Shared lesson text, full guide, technical tables and architecture diagrams |
| [website/assets](../website/assets/) | Navigation, processor diagram, styles, search and pipeline controls |
| [website/diagrams](../website/diagrams/) | Timing diagrams for the repository overview |
| [website/screenshots](../website/screenshots/) | Logisim circuit exports linked directly from the PDF |
| [website/screenshots/visualizer](../website/screenshots/visualizer/) | Guided lessons and welcome screen |
| [website/screenshots/verilog](../website/screenshots/verilog/) | Single-cycle and pipeline RTL listings |

## Publishing

The [Pages workflow](../.github/workflows/pages.yml) publishes the contents of `website/` at the existing site root when the site or policy changes on `main`. Keep the PDF and screenshot paths stable for readers of earlier editions. The workflow includes a copy of [the public policy](signing.md) at its original URL.
