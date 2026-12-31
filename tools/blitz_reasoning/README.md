Builds the Blitz additions (Maths 18-20, Reasoning 1-20, reasoning worksheets) from the Drive files.

1. In a work folder, name the PDFs `b01.pdf` to `b20.pdf`, `ana.pdf`, `cla.pdf`, `cod.pdf`, `ser.pdf`, `set1.pdf` and `set2.pdf`.
2. Run `ext.py` (removes the pen marks), then `parse.py`, `pset.py` and `ws.py`. They need pymupdf, pillow and numpy.
3. From the repository root run `build.py`. It expects the work folder at `/tmp/r` and the HTML tests in `google_drive/`.

Answers: mocks use the letter printed at the bottom left of each slide, worksheets use the printed key, and the practice set uses the teacher's ticks.
