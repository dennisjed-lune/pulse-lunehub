# Pulse in LuneHub prototype (Mastercard RFP)

The bank portal (LuneHub) with the Pulse pages that the Mastercard RFP answers commit to.
It is built on top of the Lune demo environment (`lunehub` app, "Nova Bank").
Open `index.html` in a browser. The file is about 5.5 MB and self-contained.

This is the pitch version. It does not show the internal RFP review marks (answer labels, legends, row tooltips). A small script at the end of `index.html` (`id="pitch-mode"`) hides them. The internal review version stays in the `product` workspace.

## Source
- `src/ext.js`: the add-on that adds the Pulse pages. It uses the app's own classes.
- `src/build_lunehub.py`: patches the demo base with the add-on and writes the built file. Run it from the `product` workspace, because the 5.9 MB demo base is there.

Built from the 13 Nov 2026 version.
