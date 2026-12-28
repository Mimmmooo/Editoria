<div align="center">

<img src="docs/logo.png" width="96" alt="Editoria logo">

# Editoria

**A free PDF editor for Windows, Mac, Linux and the web, with Bangla and English OCR.**<br>
Read, edit, scan, compress, organize, create and convert PDFs, on your own computer or in your browser. A private alternative to Adobe Acrobat.

বাংলা ও ইংরেজি লেখা পড়তে, খুঁজতে ও বদলাতে পারে এমন ফ্রি পিডিএফ অ্যাপ, কম্পিউটারে বা ব্রাউজারে। কোনো ফাইল আপলোড হয় না।

[![Open in your browser](https://img.shields.io/badge/Open-in%20your%20browser-0ea5e9?style=for-the-badge)](https://editoriapdf.pages.dev)
[![Download for Windows](https://img.shields.io/badge/Download-Windows-5b5bf0?style=for-the-badge)](https://github.com/Mimmmooo/Editoria/releases/latest)
[![Download for Mac](https://img.shields.io/badge/Download-Mac-5b5bf0?style=for-the-badge)](https://github.com/Mimmmooo/Editoria/releases/latest)
[![Download for Linux](https://img.shields.io/badge/Download-Linux-5b5bf0?style=for-the-badge)](https://github.com/Mimmmooo/Editoria/releases/latest)

[![Latest version](https://img.shields.io/github/v/release/Mimmmooo/Editoria?label=version&color=171933)](https://github.com/Mimmmooo/Editoria/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-8b5cf6)](LICENSE)

[Website](https://editoriapdf.pages.dev) · [Install](#install) · [First steps](#first-steps) · [User manual](docs/USER_MANUAL.md) · [Report a problem](https://github.com/Mimmmooo/Editoria/issues)

<img src="docs/screenshots/edit.webp" alt="Editoria editing a report: a highlighted sentence, an underline, a circled number and an equation" width="860">

</div>

## What you can do

| | |
|---|---|
| **Read** | Tabs, contents list, links, search, thumbnails, book view, full screen, printing and dark mode |
| **Look up** | Select a word or phrase to see its meaning in Bangla or English, offline |
| **Edit** | Move or remove any text, picture or drawing on the page, highlight, draw and erase, insert and resize pictures, add equations, shapes, text and notes, or replace existing text, in English, Bangla and more |
| **Fonts** | 135 built-in families, with matches for the Word fonts and Bangla fonts, and all 2,000 Google Docs fonts to add |
| **Organize** | Reorder, rotate, delete, extract and split pages, or add pages from other PDFs |
| **Create** | Blank PDFs, written documents, combined files, page numbers and watermarks |
| **Convert** | Word, PowerPoint, Excel and pictures to PDF, and PDFs back to Word, PowerPoint, images or text |
| **Scan** | Photos of pages become clean scans: the page is cut out of the desk, straightened and its shadows removed, in colour, grey or black and white |
| **Compress** | Make a PDF smaller for e-mail or an upload form, in three strengths, with text and links untouched |
| **Text in pictures** | Select, copy, search, edit or convert the text of scans, photos and screenshots, in Bangla and English, on your computer |

Your files never leave your device: no account, no uploads. There are 11 themes, and you can make your own.

## Use it in your browser

Open **[editoriapdf.pages.dev](https://editoriapdf.pages.dev)**: nothing to install, on any computer. It is the same app, built from this repository with every update, and it works on your files inside the browser without uploading them.

| | Website | Desktop app |
|---|---|---|
| Read, edit, organize, create, compress, scan | ✓ | ✓ |
| Dictionary and text in pictures, Bangla and English | ✓ | ✓ |
| The 135 built-in font families | ✓ | ✓ |
| Your computer's own fonts and the Google Docs fonts | | ✓ |
| Word, PowerPoint and Excel conversions | The words and tables | With fonts, pictures and layout (LibreOffice) |
| Works offline, opens PDFs from your file manager | | ✓ |

## Install

Open the **[latest release](https://github.com/Mimmmooo/Editoria/releases/latest)** and download the file for your computer from **Assets**:

| Your computer | Download the file ending in |
|---|---|
| **Windows** 10 or 11 | [`x64-setup.exe`](https://github.com/Mimmmooo/Editoria/releases/latest) |
| **Mac** with Apple Silicon (M1 or newer) | [`aarch64.pkg`](https://github.com/Mimmmooo/Editoria/releases/latest) |
| **Mac** with an Intel processor | [`x64.pkg`](https://github.com/Mimmmooo/Editoria/releases/latest) |
| **Ubuntu** 24.04 or newer, Debian 13 | [`amd64.deb`](https://github.com/Mimmmooo/Editoria/releases/latest) |
| **Other Linux** | [`amd64.AppImage`](https://github.com/Mimmmooo/Editoria/releases/latest) |

Then open the file and follow the steps. The installers are not signed with a paid certificate yet, so the first time:

- **Windows** shows a warning: choose **More info → Run anyway**.
- **Mac** blocks the file: go to **System Settings → Privacy & Security** and choose **Open Anyway**. Untick **Document converter (LibreOffice)** to save about 800 MB.
- **Ubuntu**: double-click the `.deb`, or run `sudo apt install ./Editoria_*_amd64.deb` in its folder. For the AppImage, run `chmod +x Editoria_*.AppImage` once.

Not sure which Mac you have? Look at **Apple menu → About This Mac**.

Editoria was called **PDF Studio** up to version 0.29. Installing or updating replaces a PDF Studio on your computer and keeps its settings and your work.

[![Install directly using the terminal](https://img.shields.io/badge/Install%20directly%20using%20the%20terminal-171933?style=for-the-badge)](docs/INSTALL.md)

<details>
<summary><b>Update or uninstall</b></summary>

<br>

**Update:** Editoria tells you when a new version is out. To look yourself, use **?** → **Check for updates**.

**Uninstall:** your PDFs are never touched.

| System | How |
|---|---|
| Windows | **?** → **Preferences** → **Uninstall…**, or Windows **Settings → Apps** |
| Mac | Move **Editoria** from Applications to the Trash |
| Ubuntu | `sudo apt remove editoria` |
| AppImage | Delete the file |

</details>

## First steps

1. **Open a PDF.** Drop it onto the window, or click **Open PDF**.
2. **Change it.** Use **Edit** to mark it up, or **Organize pages** to rearrange it.
3. **Export it.** Press Ctrl + S (⌘ S on a Mac). Until then your changes are kept in the app, even if it crashes.

In the desktop app, converting Word, PowerPoint or Excel uses the free LibreOffice: the full Mac installation includes it, elsewhere click **Get LibreOffice** under **Convert** once. Without it, and on the website, a basic conversion keeps the words and tables. The **[User manual](docs/USER_MANUAL.md)** explains every tool and shortcut.

<details>
<summary><b>Screenshots</b></summary>

<br>

| Start screen | Dark mode |
|---|---|
| <img src="docs/screenshots/home.webp" alt="Start screen with buttons to open, create and convert"> | <img src="docs/screenshots/viewer-dark.webp" alt="Reading a PDF in dark mode"> |
| **Convert** | **Organize pages** |
| <img src="docs/screenshots/convert.webp" alt="Convert screen with every conversion"> | <img src="docs/screenshots/organize.webp" alt="Organizing the pages of a PDF"> |

</details>

## Privacy

No account and no uploads: your files never leave your device. The desktop app goes online only to check for updates, which you can turn off, and to download LibreOffice or a font when you ask. The website does all its work in your browser. More in [SECURITY.md](SECURITY.md).

## Build from source

You need [Node.js](https://nodejs.org) 22 and, for the desktop app, [Rust](https://rustup.rs) with the [Tauri prerequisites](https://tauri.app/start/prerequisites/) of your system.

```bash
npm install
npm run tauri dev      # the desktop app, while working on it
npm run tauri build    # the desktop installers
npm run build:web      # the website, in dist/
```

## Credits and license

Made by [Selina Akter Mim](https://github.com/Mimmmooo) and [Hasibur Rahman Ayon](https://github.com/hasiiib). For a suggestion or a problem, write to [hasiibur.rahmaan@gmail.com](mailto:hasiibur.rahmaan@gmail.com). If you like Editoria, a star helps other people find it.

Free and open source under the [MIT License](LICENSE), built on [other open-source projects](THIRD_PARTY_NOTICES.md) such as LibreOffice, pdf.js and pdf-lib. The built-in dictionary comes from Open English WordNet and Wiktionary, under [CC BY-SA 4.0](THIRD_PARTY_NOTICES.md#dictionary).
