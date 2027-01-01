# Microsoft Store submission

Live listing: https://apps.microsoft.com/detail/9NCVJBVW5DXL

Copy these into Partner Center. The privacy policy and screenshots must be on `main` before submitting.

## One-time setup

1. Open an individual developer account at https://developer.microsoft.com/microsoft-store/register/ and verify your identity.
2. In Partner Center, choose **Apps and games → New product → MSIX or PWA app** and reserve **Hanzi Lens**.
3. Open **Product management → Product identity**. Copy these three values into `build.appx` in `package.json`. They are public, not secrets.

| Partner Center | `package.json` |
|---|---|
| Package/Identity/Name | `identityName` |
| Package/Identity/Publisher (starts with `CN=`) | `publisher` |
| Package/Properties/PublisherDisplayName | `publisherDisplayName` |

4. When the Windows workflow passes, download the **Hanzi-Lens-Store** artifact, extract the ZIP, and upload `Hanzi-Lens-Store.appx` under **Packages**.

The checked-in values belong to the reserved Hanzi Lens listing. The Store signs the accepted package. Each later submission needs a higher `version`, and its last part must stay 0.

## Properties

- Category: **Education** (or Books & reference → Reference)
- Price: Free
- Privacy policy: https://github.com/Web1000/Translate/blob/main/PRIVACY.md
- Website: https://github.com/Web1000/Translate
- Support: https://github.com/Web1000/Translate/issues
- Accesses, collects, or transmits personal information: answer **Yes**. The app reads selected text and the screen, although it keeps them on the PC.

## Short description

Look up Chinese anywhere on your PC, even in videos, games, and images. See pinyin and definitions in a small popup, with optional offline translation.

## Description

Look up Chinese anywhere on your PC, even in videos, games, and images.

Watching a show or playing a game? Press Ctrl+Shift+S and drag around the Chinese text. Reading in an app or browser? Highlight the text and press Ctrl+Shift+D. A small popup shows each word with its pinyin and English definitions, without switching apps.

- Works with Simplified and Traditional Chinese
- More than 120,000 dictionary entries from CC-CEDICT
- Tone colors, pinyin, and adjustable text size
- Reads Chinese text from your screen
- Optional offline translation for whole sentences
- Reads aloud with the Chinese voices installed in Windows
- Custom keyboard shortcuts

Lookups happen on your PC. There is no account, subscription, or advertising. Sentence translation needs one download of about 120 MB, then works offline.

Sentence translation is a reading aid and can make mistakes. Some protected apps and videos do not allow their text or picture to be read.

## Search terms

Chinese dictionary, pinyin, hanzi, Mandarin, Chinese OCR, Chinese translator, learn Chinese

## Screenshots

Use these files from this folder in this order (1920 × 1080): `screenshot-4.png`, `screenshot-5.png`, `screenshot-2.png`, `screenshot-1.png`, `screenshot-3.png`.

## Submission options: why the app needs runFullTrust

> Hanzi Lens is an Electron desktop app. It needs runFullTrust to run as a desktop app, register global keyboard shortcuts, read the text the user has selected in another app through Windows UI Automation (or by copying it), and capture the screen when the user asks. It reads selections or the screen only after the user presses a shortcut or clicks the capture button. It does not request administrator access.

## Notes for certification

> No account is needed. The app stays in the notification area after its window is closed.
>
> 1. Open Notepad, type 我喜欢学习中文。 and select it.
> 2. Press Ctrl+Shift+D. A popup shows pinyin and definitions.
> 3. Press Ctrl+Shift+S and drag around the same text. The popup shows the recognized text.
> 4. Optional: in Settings → Translation, choose Download language pack (about 120 MB from Hugging Face), then repeat step 2 to see an English sentence.
>
> To read selected text, the app starts Windows PowerShell with a script included in the package. It downloads no code; the optional language pack contains model data only.
