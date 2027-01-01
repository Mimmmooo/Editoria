# Editoria user manual

This guide explains where everything is in Editoria and how to use it. You don't need to read it from start to finish: jump to the part you need. Editoria was called PDF Studio up to version 0.29.

**Contents**

- [The basics](#the-basics)
- [The website](#the-website)
- [Reading a PDF](#reading-a-pdf)
- [Editing a PDF](#editing-a-pdf)
- [Organizing pages](#organizing-pages)
- [Creating a PDF](#creating-a-pdf)
- [Converting files](#converting-files)
- [Keeping and exporting your work](#keeping-and-exporting-your-work)
- [Themes, preferences and updates](#themes-preferences-and-updates)
- [Uninstalling](#uninstalling)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Good to know](#good-to-know)
- [Troubleshooting](#troubleshooting)

---

## The basics

![The start screen](screenshots/home.webp)

Editoria has three main areas. You can reach all of them from the buttons at the top right of the window:

| Button                  | What it's for                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| **Open** / **Open PDF** | Open one or more PDFs to read, edit or organize them.                                            |
| **Create**              | Make a new PDF: blank pages, a written document, combined files, or page numbers and watermarks. |
| **Convert**             | Change files into PDFs, or PDFs into other formats.                                              |

Click the logo at the top left to go to the start screen. Your PDFs stay open; click a tab to return to one. The moon/sun button switches between your last light and dark themes. The **?** button opens themes, preferences, updates and help.

> **Toolbar buttons are icons.** To keep the window tidy, buttons show only their icon. Rest the pointer on one (or reach it with Tab) to see its name and keyboard shortcut, for example "Print ⌘P" on a Mac or "Print Ctrl+P" on Windows and Linux. Short notes, such as "Saved into report.pdf.", show for a few seconds at the very top of the window; rest the pointer on one to keep it.

**Opening PDFs.** Click **Open PDF**, or drag one or more PDF files onto the window. Each file opens in its own tab at the top.

**Opening PDFs from your computer.** Editoria is listed when you right-click a PDF and choose **Open with**. To always open PDFs with it:

- **Windows:** right-click a PDF, choose **Open with → Choose another app**, pick Editoria and click **Always**.
- **Mac:** click a PDF in Finder and press ⌘ I. Pick Editoria under **Open with**, then click **Change All…**.
- **Ubuntu:** right-click a PDF, choose **Open With…**, pick Editoria and turn on **Always use for this file type**. (The `.AppImage` is not listed there.)

A dot on a tab means the document has changes you haven't saved or exported. Click the **×** on a tab to close it; Editoria asks before closing anything you haven't exported.

**Password-protected PDFs.** Editoria asks for the password when you open them. You can read and search them; **Edit** and **Organize** are not available for them.

---

## The website

Editoria also works in a web browser, at **[editoriapdf.pages.dev](https://editoriapdf.pages.dev)**, on any computer, phone or tablet, without installing anything. It is the same app, updated together with the desktop version: reload the page to get the newest one. Your files are not uploaded: the website opens and changes them in your browser.

Almost everything works the same. The differences:

- **Opening and exporting.** Choose files with **Open PDF** or drop them onto the page. A website cannot change the files on your computer, so there is no **Save**: **Export** (or Ctrl/⌘ + S) puts the PDF with your changes in your browser's downloads. Saving into the same file is in the desktop app.
- **Keyboard shortcuts** are those of your keyboard: ⌘ on a Mac, Ctrl on Windows and Linux. On a phone or tablet they are left out.
- **Fonts.** The 135 font families that come with Editoria are there; the fonts installed on your computer and the Google Docs fonts are only in the desktop app.
- **Converting.** Word, PowerPoint and Excel files use the [basic conversions](#without-libreoffice). The desktop app keeps fonts, pictures and layout, with LibreOffice.
- **Dictionary, text in pictures and themes** work as in the desktop app. They download what they need the first time, so the first look-up or reading takes a moment longer. Reading text in pictures downloads about 43 MB once, and 23 MB more for the first page in Bangla.
- **Updates, the app icon and Open with** belong to the desktop app. **?** → **Get the desktop app** leads to the download.

### On a phone or tablet

The website fits small screens. A PDF opens fitted to the width of the screen, and the sidebar with the pages opens over the page with the **sidebar** button; choosing a page closes it again. Bars that do not fit scroll sideways: swipe them to reach the rest of the buttons.

- **One finger** scrolls the pages. In **Edit**, with **Select and move**, a tap chooses the text, picture or drawing under it, and a chosen item moves with your finger; a tap on the empty page chooses nothing. Double-tap text to change it. With **Text box** and **Sticky note**, a tap adds one where it lands. With **Highlight**, **Underline** and **Strikethrough**, draw your finger over the text to mark it. With the **Pen**, the **Eraser** and the shapes, one finger draws.
- **Two fingers** move the pages with every tool, and zoom them when you spread or pinch them. A line that one finger had begun is let go of when the second one touches.
- **Organize pages:** tap a page to choose it; touch and hold a page until it lifts, then move it to its new place.
- **Hold a button** to see its name.

---

## Reading a PDF

![Reading a PDF](screenshots/viewer-dark.webp)

When a PDF is open, the toolbar has three modes on the left: **View**, **Edit** and **Organize pages**. **View** is for reading.

| To…                          | Do this                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Show or hide the sidebar     | Click the sidebar button next to the modes.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Go to a section              | Click **Contents** at the top of the sidebar, then a section. The small arrows fold and unfold chapters. The list comes from the PDF itself; some PDFs have none.                                                                                                                                                                                                                                                                                                                   |
| Follow a link                | Click it. Web links open in your browser; rest the pointer on one to see where it leads.                                                                                                                                                                                                                                                                                                                                                                                            |
| Go back after a jump         | Click **← Page …** at the bottom right, or press Alt + ←.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Go to a page                 | Click its thumbnail under **Pages**, use the **‹ ›** arrows, or type a page number and press Enter.                                                                                                                                                                                                                                                                                                                                                                                 |
| Zoom                         | Use the **−** and **+** buttons at the bottom right of the page, pinch on a trackpad, or press Ctrl/⌘ + plus or minus. Ctrl/⌘ + 0 resets to 100%.                                                                                                                                                                                                                                                                                                                                   |
| Fit the page to the window   | Click the percentage between **−** and **+**, then **Fit to width** or **Fit whole page**.                                                                                                                                                                                                                                                                                                                                                                                          |
| Turn the pages on screen     | Click the rotate buttons. This only changes how you see the pages; to rotate pages in the file, use [Organize pages](#organizing-pages).                                                                                                                                                                                                                                                                                                                                            |
| Find words                   | Press Ctrl/⌘ + F, or click the search button (magnifier) in the toolbar. Type, and the list shows every match with its page, line and the text around it. Straight quotes and dashes find curly ones too: it's finds it’s. Click a match (or press Enter / Shift + Enter for the next / previous one) to go to it; it is highlighted in orange, the other matches in yellow. Drag the bottom-left corner of the box to resize it. Esc, or a click anywhere else, closes the search. |
| See two pages side by side   | Click the **book** button at the bottom right of the page. Click it again for one page at a time.                                                                                                                                                                                                                                                                                                                                                                                   |
| Fill the screen with the PDF | Click the **full screen** button at the bottom right, or press Ctrl/⌘ + Shift + F. Use the arrow keys, Page Up/Down or Space to turn the pages, and Esc to leave. It also works together with the book view.                                                                                                                                                                                                                                                                        |
| Hide the toolbar             | Click the small arrow at its right end. The handle at the top of the page brings it back.                                                                                                                                                                                                                                                                                                                                                                                           |
| Look up a word               | Select a word or phrase and click the small book button above it. See [Dictionary](#dictionary).                                                                                                                                                                                                                                                                                                                                                                                    |
| Copy text                    | Select it with the mouse and press Ctrl/⌘ + C.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Print                        | Click the printer button, or press Ctrl/⌘ + P. Marks you have not exported yet are printed too.                                                                                                                                                                                                                                                                                                                                                                                     |
| See the details of a PDF     | Click the **ⓘ** button: file size, pages, page size, title, author and dates.                                                                                                                                                                                                                                                                                                                                                                                                       |

The buttons at the bottom right (zoom, book view, full screen) hide while the pointer rests. Move it to bring them back.

Editoria remembers the page you stopped at and opens the PDF there next time. To turn this off, use **Remember recent files** in Preferences.

### Dictionary

Select a word or a phrase in a PDF and click the book button that appears above it. A small window shows the meaning. **BN** and **EN** at its top switch between Bangla and English; Editoria remembers your choice. It works for English and Bangla words, without internet.

- Forms of a word lead to the word itself: for _went_ you also see _go_.
- Phrases such as _take into account_ have their own meaning. For a longer selection, every word and known phrase in it gets one line.
- A meaning marked with **≈** was translated by a computer and can be less exact or wrong. This is so for many less common words, in both languages.
- For a Bangla word, **BN** shows its meaning or similar words in Bangla. When there are none, you see the English meaning.
- Names often have no entry. Scanned pages have no text to select.

---

### Text in pictures

You can select, copy and search the text inside pictures: scans, photos, screenshots and posters. A scanned page, or a photo of a page, is read when you open it. The pictures in other pages are read when you ask: select one with **Select and move** in Edit mode and click **Read the text in this picture** in the small toolbar above it. A picture that was not read moves and changes size as it is. Editoria reads in Bangla and English, on your computer: a text finder looks for the lines, and engines made for Bangla and for English read them. This takes a few seconds; a small note shows while it is busy. Then drag over the words as usual, or look them up in the dictionary. You can start and end the drag beside the words too: the nearest text is taken. To change the words, choose **Edit existing text** in Edit mode.

Check important words: a letter may have been read wrong, above all in small or blurred pictures. Text that runs up, down, upside down or at a slant is read too, such as the names below a chart or a watermark across the page, and so are struck-through lines and photos of a page taken on a desk. Handwriting is read only when it is neat, and often with mistakes. To read a picture again, click **Read the text in this picture** once more. When you export the PDF, the text of scans and of the pictures you read is written into it, invisibly over them, so it can be selected and searched in every PDF program too; other pictures are left as they are. Pages you have opened before are ready at once, except right after an update, when they are read once more so that what the new version reads better shows; for a long scan you have not read yet, a note shows how far it is. To turn this off, scans too, go to **?** → **Preferences** → **Text in pictures**.

### Picture files

You can add these to a page, a new document or **Images to PDF**, and their text is read:

- **Photos and pictures:** JPG, PNG, WebP, GIF, BMP, HEIC and HEIF (iPhone), AVIF, JPEG XL (.jxl), JPEG 2000 (.jp2, .j2k), ICO, TGA, PCX, QOI and PNM (.pbm, .pgm, .ppm).
- **Scans:** TIFF. **Images to PDF** makes a page of every page in the file; elsewhere the first one is used.
- **Drawings:** SVG, and Photoshop files (.psd) saved in RGB, CMYK or grey.
- **Raw photos of cameras:** DNG, CR2, CR3, NEF, ARW, ORF, RW2, RAF, PEF and SRW. The ready photo that the camera put in the file is used.

Of moving pictures, the first one is used.

---

## Editing a PDF

![Edit mode with a highlight, an underline, a circled number and an equation being placed](screenshots/edit.webp)

Click **Edit** in the toolbar. A second row of tools appears. A hint on the right always tells you how to use the selected tool.

### Insert

Everything you can add to a page is under the **Insert** button at the left end of the tools. While one of these tools is in use, the button shows its name.

- **Picture**: a JPG, PNG, WebP, GIF, BMP, TIFF, HEIC, AVIF, SVG or [other picture file](#picture-files). When you have put it in place and click elsewhere, it becomes part of the page. To select, copy, search and edit its text like the rest of the page, click **Read the text in this picture** in the small toolbar above the selected picture. To change its size, drag the dots at its corners, which keep its shape, or the bars on its sides; **Size −** and **+** on the ribbon (or the **−** and **+** keys) make it smaller or larger around its middle, keeping its shape too.
- **Equation**: pick structures (fractions, roots, sums, integrals, matrices and more) and signs, or type LaTeX such as `\frac{a}{b}`. The preview shows the result as you type. Press Enter to insert it, and double-click it later to change it.
- **Text box**: click where the text should start, then type. Press Ctrl/⌘ + Enter or click elsewhere to finish.
- **Sticky note**: click to place a note and type your comment. Click **✓** or anywhere else to close it. Click a note's icon to open it again.
- **Rectangle**, **Ellipse**, **Line** and **Arrow**: drag on the page to draw the shape.

### Picture tools

Click a picture with **Select and move**, one you added or one the PDF had already, and the ribbon shows what you can do with it. Each change is one step to undo.

- **Crop**: a frame appears on the picture. Drag its sides or corners, or drag the whole frame to another part of the picture. Press Enter or click **✓** in the small toolbar above it to cut the picture to the frame, or press Esc or click **✕** to leave it whole. A click elsewhere on the page cuts it too.
- **Turn left** and **Turn right** turn the picture a quarter round its middle; **Flip left to right** and **Flip upside down** mirror it.
- **Look** (the sliders): **Greyscale**, **Black and white** (good for signatures and stamps), **Brighter**, **Darker**, **More contrast**, and **Make white see-through**, which takes away the white paper around a signature or a logo so the page shows through.
- **Size −** and **+** make it smaller or larger, and **Read text** reads its text now.

### The tools

| Tool                        | How to use it                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Select and move** (arrow) | Click anything on the page to select it: what you added, and the text, pictures, drawings and notes the PDF had already. Drag to move it, and drag the dots at its corners or the bars on its sides to resize it. A small toolbar above it has **Remove** (the bin; or press Delete) and, for a picture, **Read the text in this picture**. Double-click text, a note or an equation to change it. See [Moving what is on the page](#moving-what-is-on-the-page). |
| **Edit existing text**      | Click a word in the PDF, or drag over several words or lines, type the new wording, and press Enter. The new text keeps the original's look: the page colour behind it, the text colour, bold and italic, and the PDF's own font where possible. Text in pictures and scans keeps whether it was bold or italic too. Text that runs up or down the page is typed where it stands, turned as it is.                                                                |
| **Highlight**               | Select text on the page with the mouse. It's highlighted as soon as you let go.                                                                                                                                                                                                                                                                                                                                                                                   |
| **Underline**               | Select text to underline it.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Strikethrough**           | Select text to strike it out.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Pen**                     | Draw freehand with a mouse, trackpad or pen.                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Eraser**                  | Next to the pen. Drag over pen drawings, rectangles, ellipses, lines, arrows, highlights, underlines, strikethroughs or pictures you added, also once such a picture is part of the page. **Part** erases just what you move over, **Whole item** removes what you touch. The page's own pictures, scans and text are left alone.                                                                                                                                 |

### Colours and sizes

The coloured circles next to the tools set the colour of the current tool. Click the last swatch to choose any colour.

The **dropper** next to it takes a colour you can see: click the dropper, then click anywhere on the screen, also outside Editoria. On Linux, it takes colours from the Editoria window. Press Esc to stop. Every other colour choice in the app has a dropper too.

For the pen, the shapes and the eraser, a slider sets the width, from narrow to wide. Select a drawing you made before to change its width.

### Formatting text

With a **Text box** or **Edit existing text**, or when a text item is selected, the toolbar shows text formatting:

- **Font**: the three standard PDF fonts, sans serif (Helvetica), serif (Times) and monospace (Courier); the Bangla fonts; and every other font, both the 135 families that come with Editoria and the fonts installed on your computer, such as those of Microsoft Office. Each name is written in its own font. Type in the search box to find one. Office fonts that are not on your computer may not be given away with an app, so their names find the closest free font: **Calibri** finds Carlito. The letters you use are embedded in the PDF when you save, so it looks the same on other computers.
- **Get more fonts…**, at the end of the font list: all 2,000 fonts of Google Docs. Click **Add** to download one from Google; from then on it works offline.
- **Size**: pick a size, or use **−** and **+** to change it a point at a time.
- **Bold**, **Italic**, **Underline** and **Strikethrough** (Ctrl/⌘ + B, I and U while typing).
- **Alignment** (left, centre, right) for text boxes with several lines.
- **Spacing**: the space between lines (single to 3.0) and between letters (very tight to spaced out).
- **Aa Change case**: change the text to UPPERCASE, lowercase, Title Case or Sentence case.
- **Ω Symbols and mathematical signs**: mathematical signs, Greek letters, arrows and more, added where you are typing.
- **Text colour**, and a **Background** colour behind the text (or none). For replaced text the background is the cover over the old text; it starts as the page's own colour.

**Bangla** works in added and replaced text: pick a font from the **Bangla fonts** group, or just type. Bangla typed in a font without Bangla letters (such as Helvetica or Times) uses Noto Sans Bengali or Noto Serif Bengali for those words. The saved PDF keeps the real words, so they can be copied and searched.

Replaced text uses the PDF's own font, shown as **(original)** in the font list. Letters that this font lacks, and fonts that cannot be used again, get the closest other font: when Editoria does not know the font's name, it tells by its look whether it is serif or sans serif. It keeps the original's place on the line: a stand-in font is gently stretched or narrowed to the original's width. Only the letters change: pictures, table lines, coloured cells and other lines of text behind or next to them stay as they are. In a scan, where the letters are part of the picture, they are painted out with the paper around them.

**Scans and pictures.** When letters are only part of a picture or drawn shapes, as in scans, screenshots and many Bangla books, Editoria reads them in Bangla and English when you choose **Edit existing text**. The new text gets the closest of the standard fonts, bold if the old text was, as tall as the old letters and where they stood. This takes a few seconds per page and happens on your computer. Then click a word or drag over the text as usual, and check its wording: a letter may have been read wrong.

**Text that runs up or down**, in the PDF or in a picture, such as the name beside a chart or a note along the margin, changes the same way: click it, and type where it stands. The new text is saved turned as the old one was.

**Words and passages.** A click on a word changes just that word. The rest of its line stays as the page draws it: a longer or shorter word moves it along instead of running into it. Drag over several words, or across two or more lines, to change them together as one text; the drag may start in the margin or between two lines. A click on a word you changed before chooses just that word again. A passage wraps to the width of the old one and brings the rest of its paragraph along, so the lines flow again as you type. Justified, centred and right-aligned text, a first-line indent and hanging lists keep their shape; text whose lines start in no regular way keeps its line breaks. In a passage, Enter starts a new paragraph and a click elsewhere finishes. While you change a word or a passage, a click on another word or a drag over other lines finishes it and starts on those at once. If the new text is longer, the passage grows downward. Move or resize the finished text with **Select and move**.

Changes apply straight away to the text you are typing or the selected text item.

### Moving what is on the page

**Select and move** takes hold of everything on a page, not only what you added. Rest the pointer on something to see its outline.

- **Several at once:** drag over empty space to draw a box around them, or hold Shift (or ⌘ / Ctrl) and click each one. ⌘ A selects everything on the page. Then drag, or press Delete, and all of them follow.
- **Small steps:** the arrow keys move the selection by one point, with Shift by ten. The **−** and **+** keys make a selected picture smaller or larger.
- Text that stands on a picture, a coloured box or in a frame moves along with it.
- Text is taken line by line. A drawing is moved as a picture, and so is text that runs at an angle.
- A picture that fills the whole page, such as a scan, is the page's background and stays in place. The lines of text in it can be moved and removed.
- Text that a picture was put over stays where it is when you move the picture: it lay hidden under it.
- The text read in a picture moves with it, also text that another program read before, so it is found only where the picture is now, also by search and text selection while you are still moving it. A removed picture's text is no longer found. To edit the words in a picture you have moved, change them before you move it, or export the PDF and open it again.

> **Removed is covered, not erased.** The old text or picture is hidden under the page's own background, but its data stays in the PDF file. Do not rely on this to hide secrets.

The small arrow button at the right end of the Edit ribbon hides the ribbon and the toolbar above it, to give the page more room. Click the small handle at the top of the page to bring them back.

Sticky notes have their own six colours at the top of the note. Drag the note's bottom-right corner to make it wider or taller. The bin icon deletes the note.

### Undo and redo

Use the curved arrows at the top right, or press Ctrl/⌘ + Z to undo and Ctrl/⌘ + Shift + Z (or Ctrl/⌘ + Y) to redo. Undo works for every edit, page change and stamp, also after you closed the document or Editoria.

### Edit history

Click the clock with the arrow, next to undo and redo, to see every step with its time, newest first. Click a step to see the PDF as it was then; click a later one to go forward again. If you change something after going back, the steps after it are replaced. To take a step out of the list, click the **×** beside it (or press Delete on it); taking out the step you are on goes back to the one before it. Editoria keeps up to 300 steps, and up to 20 for changes to the pages themselves.

### How edits are exported

Your marks are exported as standard PDF annotations, so they show up in other PDF apps (Preview, Acrobat, browsers) and can still be edited there.

> **Edit existing text covers, it doesn't erase.** The old text is hidden under a box in the page's colour with the new text on top, but it is still inside the file. Don't use it to remove private information such as account numbers.

---

## Organizing pages

![Organize pages](screenshots/organize.webp)

Click **Organize pages**. Every page appears as a card.

**Selecting pages.** Click a page to select it. Shift-click to select a range, and use **Select all** for every page.

| Button                             | What it does                                                                                                                             |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Rotate left** / **Rotate right** | Turns the selected pages a quarter turn.                                                                                                 |
| **Delete**                         | Removes the selected pages.                                                                                                              |
| **Extract**                        | Saves the selected pages as a new PDF. The original keeps all its pages.                                                                 |
| **Split**                          | Cuts the PDF into several files. Type the page ranges, separated by semicolons (for example `1-3; 4-10`), then click **Split and save**. |
| **Blank page**                     | Adds an empty page after the last selected page, or at the end if nothing is selected.                                                   |
| **Add PDFs**                       | Adds the pages of other PDFs to this one.                                                                                                |

To **reorder pages**, drag a card to its new place.

If you switch to Organize pages while you have marks from Edit mode, they're added to the pages first so they move with them.

---

## Creating a PDF

![The Create screen](screenshots/create.webp)

Click **Create** at the top. Choose one of four tools. Whatever you create opens in a new tab, ready to edit and export.

### Blank PDF

Choose a **Page size** (A4, Letter, Legal, A3 or A5), **Portrait** or **Landscape**, and how many **Pages**. Then click **Create**. This is useful for a form to fill in, a page to sign, or notes.

### Write a document

![Writing a document](screenshots/write.webp)

Type as you would in a word processor:

- **Normal text / headings**: the menu on the left of the toolbar.
- **Colour**, **Bold**, **Italic**, **Underline**, **Strikethrough**.
- **Align** left, centre, right or justify.
- **Bulleted** and **numbered lists**.
- **Table**, **Picture**, a horizontal **Line**, and a **Page break** (scissors).

Under the toolbar, set the **Page** size, orientation, **Margins** and **Font**. Click **Create PDF** when you're done.

Your draft is kept automatically, so you can close the screen and come back to it later.

### Combine files

Add PDFs, pictures and Office documents (Word, PowerPoint, Excel and others). Use the arrows to put them in order, then create one PDF from all of them.

### Page numbers and watermark

This works on the PDF you have open, or click **Use another PDF** to pick a different one. You can add any of these:

- **Page numbers**: choose the **Position** (top or bottom; left, centre or right), the **Style** (for example `3`, `Page 3`, `Page 3 of 12`, `3 / 12`) and the number to **Start at**.
- **Header** and **Footer**: text at the top or bottom of each page. Type `{date}` to insert today's date.
- **Watermark**: large text across the page, such as CONFIDENTIAL or DRAFT. Choose its **Colour**, **Strength** (how see-through it is), and **Diagonal** or **Straight**.
- **Pages**: leave empty for all pages, or type which pages to change, for example `2-10, 12`.

On an open PDF, you can undo the result with Ctrl/⌘ + Z like any other edit.

---

## Converting files

![The Convert screen](screenshots/convert.webp)

Click **Convert** at the top. Choose **From PDF** or **To PDF**, pick a format, add your file, and click **Convert**. The PDF you have open is already filled in.

### To PDF

| Format                 | Accepts                                              | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Word to PDF**        | .docx, .doc, .odt, .rtf, Pages                       | Keeps fonts, pictures and page layout.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **PowerPoint to PDF**  | .pptx, .ppt, .odp, Keynote                           | One page per slide.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Excel to PDF**       | .xlsx, .xls, .ods, .csv, Numbers                     | Sheet by sheet.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Images to PDF**      | JPG, PNG, TIFF, HEIC and [more](#picture-files)      | Choose the **Page size**, **Orientation** and **Margins**. With several pictures, tick **Put all pictures in one PDF** and arrange them in order with the arrows. **Make the text in pictures selectable** lets you select, copy and search their text in any PDF program. **Photos of pages** turns photos of documents into clean scans: each page is cut out of what it lies on, made straight when it was taken at an angle, and its shadows are taken away, **in colour**, **in grey** or **black and white** (the sharpest text and the smallest file). |
| **Other files to PDF** | .txt, .html, .xml, drawings (.odg, Visio), Publisher |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### Without LibreOffice

Word, PowerPoint and Excel conversions use LibreOffice, which is part of the full Mac installation and an extra on Windows and Linux. Without it, the Convert screen says so and offers **Get LibreOffice**:

- **Get LibreOffice**, then **Install LibreOffice**. It is a 220 to 380 MB download, depending on your system, that you only do once. You can keep working, or press **Stop** and continue later from the same point.
- **Basic conversion.** Where there is one, the app uses a simpler conversion that works right away:

| Conversion                          | Basic conversion                                                                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **PDF to Word** or **OpenDocument** | Headings, paragraphs and tables drawn with lines, without pictures or design.                                                                                            |
| **PDF to PowerPoint**               | Every page as a picture on its own slide. The words cannot be changed.                                                                                                   |
| **Word to PDF**                     | Only the text of .docx files. English and Western European letters only.                                                                                                 |
| **PowerPoint to PDF**               | The words and tables of .pptx files, one page per slide. English and Western European letters only.                                                                      |
| **Excel to PDF**                    | The values of .xlsx and .csv files as tables, sheet by sheet, without colours or charts. Wide sheets get pages on their side. English and Western European letters only. |
| **Other files to PDF**              | .txt files only. English and Western European letters only.                                                                                                              |

Images to PDF, PDF to images and PDF to text never need LibreOffice. To remove a LibreOffice you added this way, use **?** → **Preferences** → **Document converter**.

### Where the new files go

The new PDFs open in Editoria, so you can check them and export them where you like.

### From PDF

Use the PDF you have open, or choose another one, and pick a format. Under **Pages**, keep **All**, or choose **Custom** and type the pages, for example `1-5, 8`.

| Format                                       | Gives you                                              | Options                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Word** or **OpenDocument**                 | An editable .docx or .odt                              | **Editable** rebuilds the text with headings, lists, tables and pictures, so it's easy to change. It keeps fonts, sizes, colours, line spacing, coloured boxes behind text, and the page colour (for example of exported slides). **Exact layout** keeps every element where it was on the page, but it's harder to edit. |
| **PowerPoint**                               | A .pptx with one slide per page                        |                                                                                                                                                                                                                                                                                                                           |
| **Images**                                   | One picture per page: PNG, JPG, WebP, TIFF, BMP or GIF | **Automatic** looks at the PDF and picks JPG for photos and scans, and PNG for text and drawings. **Screen** (72 dpi), **Standard** (150 dpi) or **Print** (300 dpi). You pick a folder for the pictures. WebP is not available on Macs.                                                                                  |
| **Plain text**, **Markdown** or **Web page** | The words of the PDF, in a .txt, .md or .html file     |                                                                                                                                                                                                                                                                                                                           |
| **Smaller PDF**                              | The same PDF, smaller, for e-mail or an upload form    | **A little**, **Balanced** or **Smallest**: pictures sharper than the page can show are shrunk, and photos are saved again as JPEG. Text, links and forms stay as they are. If nothing can be made smaller, no file is saved.                                                                                             |

Formulas on a line of their own, charts and drawings become pictures in an editable Word file, so they look as they did.

The text of scanned pages is read on your computer, in Bangla and English, so they can be converted too. A long book takes a while; convert a few **Custom** pages first to see the result.

---

## Keeping and exporting your work

**Keeping.** Editoria stores every change on your computer as soon as you make it. If it crashes or your computer loses power, your PDFs open again with your changes the next time. Only text you are typing at that very moment can be missing.

**Saving.** Your PDF file itself changes only when you save or export. In the desktop app, click **Save** at the top right, or press Ctrl/⌘ + S, to write your changes into the PDF you opened, with no new file. A note at the top says where it was saved. Editoria writes it safely, so a crash can't leave you with a half-written PDF.

**Exporting.** To keep the PDF as it was and put your changes in a new file, click **Export as a new PDF…** (the share button next to **Save**), or press Ctrl/⌘ + Shift + S, and choose where to put it. A PDF made in Editoria, such as a combined or converted file, has no file of its own yet, so **Save** asks where to put it the first time.

**Closing.** When you close a PDF or quit with new changes, Editoria asks what to do:

| Choice                  | What happens                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Save** or **Export…** | Writes the PDF file first, then closes. The app saves into the PDF's own file; the website exports a new one. |
| **Close** or **Quit**   | Keeps your changes. Open the PDF again, or pick it under **Not exported yet** on the start screen.            |
| **Discard changes**     | Deletes your changes and their history for good. Your PDF file stays as it was.                               |

The history of a PDF you exported and closed is deleted after 30 days, or when you clear it under **?** → **Preferences** → **Edit history**. Changes you haven't exported stay until you export or delete them. If another app changed the PDF in the meantime, it opens as it is now, and your earlier changes stay on the start screen.

---

## Themes, preferences and updates

Click the **?** button at the top right (or press Ctrl/⌘ + , for preferences).

**Themes.** Pick one of the 11 themes, or **Match my computer** to follow the system's light or dark appearance. **New theme** makes your own: choose a background and two accent colours, and the window shows the result as you go. Use the pencil on one of your themes to change or delete it. The logo takes the colours of your theme, and so does the app icon. On Windows the icon changes while Editoria is open. On a Mac it changes everywhere; if **Themes** shows **App icon**, click **Allow…** once and enter your password to have it in Finder, Launchpad and the Dock of a closed app too. On Linux the title bar follows too, and the dock icon may need a few seconds; with the AppImage, the desktop chooses the icon.

**Preferences.** Choose the zoom PDFs open at, whether page thumbnails show, whether the text in pictures is read, whether animations play, and whether recent files are listed on the start screen. You can also clear the edit history of exported PDFs.

**Updates.** When a new version is out, Editoria can:

| Option                         | What happens                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------- |
| **Ask me**                     | A pop-up shows what's new. You choose to download it, wait, or skip that version. |
| **Download in the background** | The update is downloaded quietly; you are asked before it is installed.           |
| **Install automatically**      | The update is downloaded and then installed when you quit.                        |
| **Off**                        | Editoria never checks. **Check now** still works.                                 |

An update replaces all of Editoria at once, with its fonts, dictionary and help, and the text in pictures is read again with it. Editoria asks about changes you haven't exported before it restarts for an update. A Mac, and Ubuntu with the `.deb`, then ask for your password, because the app belongs to the system there.

---

## Uninstalling

**On a Mac,** move **Editoria** from Applications to the Trash. Your PDFs are not touched. The LibreOffice that came with the full installation (about 800 MB) stays in `/Library/Application Support/PDF Studio`; to remove it too, choose **Go → Go to Folder…** in Finder, enter `/Library/Application Support` and move the **PDF Studio** folder to the Trash.

Versions up to 0.12 came with a separate app named **Uninstall PDF Studio**. It is removed when you update; your Mac may ask for your password once for that.

**On Windows,** use **?** → **Preferences** → **Uninstall…**, or Windows **Settings → Apps**. Tick **Delete the application data** to also remove your settings and the LibreOffice that Editoria downloaded.

**On Ubuntu,** run `sudo apt remove editoria` (`sudo apt remove pdf-studio` for versions up to 0.29). To remove the LibreOffice that Editoria downloaded, first use **?** → **Preferences** → **Document converter** → **Remove**. An `.AppImage` is just a file: delete it.

---

## Keyboard shortcuts

On a Mac use ⌘ and ⌥ (Option); on Windows and Linux use Ctrl and Alt. **?** → **Keyboard shortcuts** shows them for the keyboard you are using. On a phone or tablet there are none.

| Shortcut            | Action                                                                      |
| ------------------- | --------------------------------------------------------------------------- |
| ⌘ S                 | Save into the PDF's own file (Export as PDF on the website)                 |
| ⌘ Shift S           | Export as a new PDF (desktop app)                                           |
| ⌘ P                 | Print                                                                       |
| ⌘ ,                 | Preferences                                                                 |
| ⌘ F                 | Search (Enter / Shift Enter for next / previous match)                      |
| ⌘ B / ⌘ I / ⌘ U     | Bold / italic / underline while typing text (Edit mode)                     |
| ⌘ Z                 | Undo                                                                        |
| ⌘ Shift Z           | Redo (Ctrl Y works too on Windows and Linux)                                |
| ⌘ + / ⌘ −           | Zoom in / out                                                               |
| ⌘ 0                 | Zoom to 100%                                                                |
| ⌥ ← / Alt ←         | Back to the page before a jump                                              |
| ⌘ Shift F           | Full screen (Esc to leave; arrow keys, Page Up/Down or Space to turn pages) |
| ⌘ C                 | Copy selected text                                                          |
| ⌘ A                 | Select everything on the page (Select and move)                             |
| Shift click         | Add an item to the selection, or take it out (Select and move)              |
| Arrow keys          | Move the selected items; with Shift in larger steps (Edit mode)             |
| − / +               | Make the selected picture smaller / larger (Edit mode)                      |
| Enter / Esc         | Cut the picture to the crop frame / leave it whole (while cropping)         |
| Delete or Backspace | Delete the selected items (Edit mode)                                       |
| Esc                 | Cancel typing, or deselect                                                  |
| Enter               | Finish replacing text (Edit existing text); a new paragraph in a passage    |
| ⌘ Enter             | Finish a text box or sticky note                                            |

---

## Good to know

- **Everything stays on your computer.** Editoria works offline and never uploads your files. It only goes online to look for updates, and to download LibreOffice or a font if you ask for it.
- **Your original changes only when you say so.** Changes are written to the PDF only when you click **Save** (into the same file) or **Export** (into a new file, where you choose).
- **Characters in added text.** Text boxes, replaced text, page numbers, headers, footers and watermarks work with Bangla and most other languages. Bangla from old PDFs that store it in drawing order (for example "িক" for "কি") is put back in typing order when you edit it. Bangla saved by Mac programs such as Pages, whose joined letters the PDF does not keep, is read from the page instead.
- **Converted Word files** are a close match, not a perfect copy. Check the result, especially complex layouts.

---

## Troubleshooting

**macOS won't open the installer.**
It isn't signed with a paid Apple certificate yet. Try to open it once, then go to **System Settings → Privacy & Security**, scroll down and choose **Open Anyway**.

**Windows warns about the installer.**
It isn't signed with a paid certificate yet. Choose **More info**, then **Run anyway**.

**The AppImage doesn't open on Ubuntu.**
Make it executable (right-click → **Properties** → **Executable as Program**). If it still doesn't open, install the `.deb` instead.

**The LibreOffice download stops.**
Check your connection and click **Try again**. It continues where it stopped.

**A PDF won't open.**
It may be damaged, or not really a PDF. Try opening it in another app. If it asks for a password, type the password to open the document.

**A conversion fails.**
Check that the original file opens in its own app. Very large files can take a minute or two; keep the window open until it finishes.

**Highlight doesn't do anything.**
The page may be a scan. Wait until **Reading the text in pictures…** is gone, then try again. Text in a picture on another page is read when you ask: select the picture and click **Read the text in this picture**. If nothing can be selected, see whether **Text in pictures** is on under **Preferences**. For handwriting, use the Pen or a Rectangle instead.

Still stuck? [Open an issue](https://github.com/Mimmmooo/Editoria/issues) and describe what happened, or write to [hasiibur.rahmaan@gmail.com](mailto:hasiibur.rahmaan@gmail.com).
