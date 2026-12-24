# Data and OCR notices

Dictionary: CC-CEDICT, provided by the CC-CEDICT community and MDBG, licensed under Creative Commons Attribution-ShareAlike 4.0. Distributed as a JSON conversion by Matt Tingen through cedict-json 1.3.20251213, preserving the supplied definitions. Source: https://www.mdbg.net/chinese/dictionary?page=cedict . Conversion: https://github.com/matt-tingen/cedict-json . License: https://creativecommons.org/licenses/by-sa/4.0/ . The app's lookup index and segmentation are generated from that data; these do not alter the dictionary definitions. The package includes the CC-BY-SA license text.

OCR models: Tesseract tessdata_fast, Apache License 2.0. Source and license: https://github.com/tesseract-ocr/tessdata_fast . Tesseract.js is Apache-2.0 licensed. Electron and other third-party dependencies retain their respective licenses in the installed packages.

Offline translation runtime: Hugging Face Transformers.js, Apache-2.0; ONNX Runtime, MIT; OpenCC-JS, MIT and Apache-2.0. These packages retain their license files in the distributed dependencies. OPUS-MT Chinese-English weights and Xenova's ONNX conversion are downloaded from https://huggingface.co/Xenova/opus-mt-zh-en . The conversion declares Helsinki-NLP/opus-mt-zh-en as its base model. The validated base model is CC BY 4.0; the app preserves both model cards, includes the CC BY 4.0 license text, and records licensing provenance, immutable revisions, and file hashes in pack.json. The downloaded weights are the quantized ONNX conversion by Xenova; this app does not modify them. No language-model weights are committed to this repository.

Windows focus handling: Koffi, MIT. Its license file is retained in the distributed dependencies.
