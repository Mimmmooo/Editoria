# What's new in Editoria

This file is shown in the app (the **?** button → **What's new**), in the update pop-up and as
the text of each GitHub release. Add a section for every version, newest first, in this format.
A version for some systems only names them: `## 1.2.3 (date) [Windows, Linux]`.

## 0.35.0 (2027-01-01)

- **Pictures are read when you ask.** A scanned page, or a photo of a page, is still read as soon
  as you open it. The pictures in other pages are no longer read by themselves: select one and
  click **Read the text in this picture** to select, search or change its words. A picture that
  was not read moves and changes size as it is, with nothing drawn again over it. A page you
  asked for stays read: a picture on it that you move or put in is read again.
- **Exporting is much faster for PDFs with pictures.** Only the text of scans and of the pictures
  you read is written into the exported PDF, so the pictures are no longer all read while you
  wait, and no text you did not ask for goes into the file.
- **The button that read the pictures of every page is gone**, with the reading it started. How
  pictures are read has not changed.

## 0.34.1 (2027-01-01)

- **Fixed:** making a picture larger or smaller, with its corner or with the size buttons, threw
  the words on it across the page: text that the picture had been read for, or that stood on it,
  came out huge or tiny and far from the picture. Everything on a picture now grows and shrinks
  with it and stays in its place on it.
- **The website only exports.** A website cannot change the files on your computer, so it has no
  **Save** button: **Export** puts the PDF with your changes in your downloads, as before 0.34.
  Saving into the same file is in the desktop app.
- **A tidier toolbar.** The buttons at the right are in groups: finding, undo and history, the
  document's details and printing, and last, together, the buttons that keep your work.

## 0.34.0 (2027-01-01)

- **Save into the same file.** The new **Save** button at the top right, or Ctrl/⌘ + S, writes
  your changes into the PDF you opened, with no new file. **Export as a new PDF…** next to it, or
  Ctrl/⌘ + Shift + S, still keeps the PDF as it was and puts your changes in a new file. On the
  website this works in Chrome and Edge on a computer, for a PDF opened with **Open PDF**; in the
  app, closing a PDF with changes offers **Save** too.
- **Notes show at the very top, for a few seconds.** "Saved", "restored" and error notes no
  longer cover the toolbar; rest the pointer on one to keep it.
- **Fixed:** text in some fonts lost its last letter. When the PDF's font kept that letter at
  the end of its list, such as the g of "Psychology" in a slide, Editoria drew it in another font
  as soon as you moved a picture or changed text on the page, so the word looked doubled. It now
  stays in the PDF's own font.
- **Fixed:** moving a picture that another program had read, such as a diagram or a scan saved
  with searchable text, drew all its words again in black over the picture, so every word looked
  doubled. The picture now moves as it is, with its words in it, and its text can still be
  selected and searched where the picture is now, also in the exported PDF.
- **The keyboard shortcuts are those of your keyboard**: ⌘ and ⌥ on a Mac, Ctrl and Alt on
  Windows and Linux, in **?** → **Keyboard shortcuts** and when you rest the pointer on a button.
  On a phone or tablet they are left out.
- **Smaller buttons and icons on a phone**, so the bars at the top take less of the screen.

## 0.33.0 (2026-12-30)

- **Change text that runs up or down the page.** With **Edit existing text**, click text that
  runs up or down, in the PDF or in a picture or scan, such as the name beside a chart or a note
  along the margin. You type it where it stands, turned as it is, and it is saved that way.
- **Fixed:** changed text could come out in another font. When the PDF's font has a name
  Editoria does not know, such as Linux Libertine from LibreOffice, the letters that the PDF's own
  copy of the font lacks were written in Helvetica. Editoria now tells such a font by its look,
  so serif text stays serif, and gives those letters a font like it. Bangla fonts such as Kohinoor
  Bangla, SolaimanLipi, Kalpurush and Nikosh get a Bangla font that looks like them.
- **Fixed:** since 0.31, a changed line in a picture or scan came out too large, a little higher
  and further right than the old one, often in a font that did not look like it, and bits of its
  first and last letters stayed on the page. The new text now stands where the old letters stood,
  as tall as they were and in the font closest to theirs, and the old letters go completely.

## 0.32.0 (2026-12-29)

- **The website works on phones and tablets.** Everything fits a small screen: a PDF opens
  fitted to its width, the sidebar opens over the page and closes when you choose a page, bars
  that do not fit scroll sideways, and Settings shows its sections in a row above the page.
- **Made for fingers.** One finger scrolls the pages, also in Edit: a tap chooses the text,
  picture or drawing under it, and a chosen item moves with the finger. A tap adds a text box or
  a sticky note where it lands, and a finger drawn over text highlights, underlines or strikes it
  out. Two fingers move and zoom the pages with every tool, without zooming the whole window,
  while one finger draws with the Pen, the Eraser and the shapes. The handles of a chosen item
  are easier to take hold of.
- **Organize with a finger.** Pages scroll under a finger and a tap chooses one; touch and hold a
  page to pick it up and move it.
- **Hold a button to see its name**, as the mouse shows it on a computer. On a phone or tablet,
  the ribbon keeps Insert, the tools and the button that hides it on one line, and the menus leave
  out the keyboard shortcuts.
- **Fixed:** on a phone, Edit and Organize could not be scrolled, as the pages took every touch;
  highlighting needed a mouse; and a symbol panel or colour panel could open partly off the
  screen.
- **Fixed:** reading text in pictures on a phone or tablet ran several engines at once, which
  could close the browser's tab for want of memory. It reads with one at a time there.
- **Fixed:** on the website, the first pages with text in pictures downloaded the same Bangla
  and English reading data up to three times at once, about 12 MB more than needed. It is now
  downloaded once.

## 0.31.0 (2026-12-29)

- **Bangla in scans and pictures is read much better.** A second engine made for Bangla
  (PG-OCR) reads every line with Bangla again, and where the readings differ its words mostly
  win. On our test pages of scanned, small and photographed Bangla, half as many letters are read
  wrong as before, 97 in 100 words are found (92 before), and stray wrong words are rare. Bangla
  and English mixed on one line come out right too.
- **Sharper English, numbers and signs.** The engine for Latin letters is now PaddleOCR's
  PP-OCRv6, which reads blurred and scanned lines far better than the one before.
- **Text that was missed is found.** A text finder (PP-OCRv6) looks for the lines of text in
  every picture: white words on a coloured button, a time beside a chat message, and the lines of
  a photographed screen or poster, also when they are slightly turned. On our test screenshots
  and photos, 95 in 100 words are found (89 before); on a photographed poster, all of them.
- **Fixed:** a short word that both engines read could be shown twice ("a a").
- **Fixed:** on the website, the reading data for English was downloaded twice at the same time,
  and when one of the downloads failed or took over a minute, English in pictures was no longer
  read until the page was reloaded. Each file is now downloaded once, however long it takes.
- Reading takes a little longer: about half a second more per page, a second or two on pages in
  Bangla. On the website, the first page with pictures to read downloads about 43 MB of reading
  data once, and the first page in Bangla 23 MB more; the app has it built in.
- **A cleaner picture frame.** A chosen picture has dots at its corners and slim bars on its
  sides to resize it, which cover less of the page. Small items keep only the corners.
- **One small toolbar** above what you chose holds **Remove** and, for a picture, **Read the
  text in this picture**. The separate **−** and **+** buttons under a picture are gone: **Size**
  on the ribbon does the same, and so do the **−** and **+** keys. Cropping shows **✓** and **✕**
  in the same place.
- **A tidier ribbon.** The picture's **−** and **+** are now one **Size** control, and the hint
  at the right end steps aside while the tools of a picture or of text are shown.
- **On a Mac, the app is called Editoria in the Applications folder too.** A copy updated from
  PDF Studio kept its old name there; it takes the new one when you quit it.

## 0.30.2 (2026-12-28)

- **Also by us**, under **About**, now lists Namao, the download manager for files, videos and
  torrents (once called Download Manager), Trimistra, and Perikit, which sets up your keyboard,
  mouse and laptop light, each with a line on what it does.

## 0.30.1 (2026-12-28)

- **The website moved to editoriapdf.pages.dev.** The address named in 0.30.0 is not ours: open
  Editoria in your browser at **editoriapdf.pages.dev**. **Open website** under **About** goes
  there now.

## 0.30.0 (2026-12-28)

- **PDF Studio is now Editoria.** A new name for the same app. Updating keeps your settings,
  recent files, themes and unfinished work, and the copy on your computer gets the new name: on
  Windows it moves to a folder called Editoria, on a Mac it becomes **Editoria** in Applications,
  and on Ubuntu the package `editoria` takes the place of `pdf-studio`.
- **Editoria on the web.** Open **editoria.pages.dev** in any browser to use Editoria without
  installing it: read, edit, organize, create, compress, scan, look up words and read the text in
  pictures, with the 135 fonts that come with the app. Your files stay in your browser and are
  never uploaded. The website is updated together with the app.
- **PowerPoint and Excel to PDF without LibreOffice.** The basic conversion now also takes .pptx
  files, one page for each slide with its words and tables, and .xlsx and .csv files, sheet by
  sheet as tables, with dates and percentages as the sheet shows them. Wide sheets get pages on
  their side.
- **PDF to PowerPoint without LibreOffice.** Every page becomes a picture on its own slide.
- **About** shows the website in the desktop app, and the desktop app on the website.

## 0.29.0 (2026-12-25)

- **Picture tools on the ribbon.** Click a picture and the ribbon shows what can be done with it:
  **Crop**, turn left or right, flip left to right or upside down, a new look (**Greyscale**,
  **Black and white**, **Brighter**, **Darker**, **More contrast**, **Make white see-through**),
  **−** and **+** for its size, and **Read text**. They work on pictures you add and on the
  page's own pictures, and each change is one step to undo.
- **Crop a picture.** **Crop** puts a frame on the picture: drag its sides or corners, or drag the
  whole frame to another part. **Enter** or **✓** cuts the picture to it, **Esc** or **✕** leaves
  the picture whole, and a click elsewhere on the page cuts it too.
- **More text is read in screenshots and pictures.** A line that was read without certainty the
  first time, such as white words on a coloured button or a bar, is read once more on its own and
  kept when that reading is sure. "১২" between Bangla words is no longer read as "$২", and
  **Read text** on one picture reads it as finely as its pixels allow.
- **Changing several lines of a picture's text no longer piles them up.** Dragging over a heading
  and the lines under it gave them all the heading's size, so they overlapped. Now the lines of
  one size are changed together and the others stay as they are.
- **A smaller project to download.** The text-reading data is no longer kept with the source
  code: it is fetched, and checked, when the app is built.

## 0.28.0 (2026-12-25)

- **Photos of pages become clean scans.** In **Convert → Images to PDF**, choose **Photos of
  pages** to have each photo of a document, a certificate or an ID card cut out of the desk it
  lies on, made straight when it was taken at an angle, at its true shape, and freed of shadows
  and uneven light. Choose colour, grey, or black and white for the sharpest text and the smallest
  file. It all happens on your computer.
- **Make a PDF smaller.** **Convert → Smaller PDF** shrinks the pictures of a PDF, for sending by
  e-mail or uploading to a form: **A little**, **Balanced** or **Smallest**. Text, links and forms
  stay as they are, and the text of scanned pages is read just as well afterwards. A PDF that
  cannot be made smaller is left alone.
- **Make a picture larger or smaller with a click.** A selected picture has **−** and **+**
  buttons under it, and the **−** and **+** keys do the same: the picture grows or shrinks around
  its middle and keeps its shape. A few presses in a row are undone as one step.
- **The eraser takes away part of what you added.** Besides pen drawings, it now erases just the
  part it moves over of rectangles, ellipses, lines, arrows, highlights, underlines,
  strikethroughs and pictures you added, also once such a picture is part of the page.
  **Whole item** removes everything it touches. The page's own pictures and scans are left alone,
  and the eraser now always sits next to the pen.
- **Fewer files to choose from on the download page.** Each release now lists only the installers
  and what the app's updater reads.

## 0.27.2 (2026-12-24)

- **Reading a picture no longer ties the text behind it to it.** After **Read text** on a picture
  that covers part of the page, the text under it could still be taken along when the picture
  moved, and the picture's own words were sometimes missed where they met lines of the page. Now
  the app waits until the picture is fully loaded before it decides what is hidden, also for lines
  the picture covers only in part, and the picture's words can be clicked and changed even where
  they lie over text of the page.
- **Choosing several lines is surer.** A drag may now start in the margin or between two lines,
  and a quick drag is no longer lost: the lines under it are chosen and change together as one
  text.
- **A click chooses one word, also on text changed before.** Clicking a word you changed earlier
  opened all of the changed text with everything chosen. Now just the clicked word is chosen, in a
  single line, a passage or the rest of the line that moved along. The same is true on lines whose
  words the app could not tell apart at first.
- **Pictures are read again after an update.** What was read from pictures is kept so that they
  open at once, but it was kept across updates too, so a better way of reading never showed on
  pictures read before. Now each update reads them again, once, with everything it reads better.

## 0.27.1 (2026-12-23)

- **A picture put over text works like any other.** Its words were not read when it covered text
  of the page, and dragging it took that hidden text along, or took hold of the text instead of
  the picture. Now the text under it stays where it is, hidden, and the picture's own words are
  read. Text drawn on top of a picture still moves with it, and text under a see-through stamp
  can still be changed.
- **Choosing lines right after changing a word.** While a word was open, dragging over other lines
  only closed it. Now it finishes the word and chooses those lines at once; a click on another
  word opens that word straight away.

## 0.27.0 (2026-12-23)

- **Moved pictures no longer show their text twice.** When you moved a picture whose text had been
  read, its words were found both at the old place and at the new one, one over the other. Now
  they are only where the picture is, also in the exported PDF.
- **Edit one word, or a whole passage.** With **Edit existing text**, a click on a word changes
  just that word. The rest of the line stays as the page draws it: when the new word is longer or
  shorter, it moves along, looking just as before. Drag over several words or lines to change them
  together as one text.
- **Passages flow again.** A changed passage wraps to the width of the old one, and the rest of
  the paragraph comes along. Justified, centred and right-aligned text, first-line indents and
  hanging lists keep their shape. Enter starts a new paragraph.
- **Moved pictures take their text along at once.** Search and text selection find the words of a
  moved picture at its new place straight away, and none of a removed one.
- **Bangla words can be clicked one by one,** also in PDFs that draw some joined letters like
  spaces.

## 0.26.0 (2026-12-23)

- **Edit existing text keeps words and lines whole.** In justified paragraphs, spaced-out headings
  ("S U M M A R Y"), lines with wide gaps between words, small capitals and text in the Mac's own
  font, every word, and sometimes every letter, came as a piece of its own. Now a whole line is one
  piece again, as in PDFs from Word, Google Docs, browsers, LaTeX and Pages; table cells and
  columns still stay apart.
- **Bangla from Mac programs can be edited.** Pages, TextEdit and Preview save Bangla in a way
  whose joined letters cannot be taken back out of the PDF, so editing showed "দ=াল" for
  "দ্যাল". Such Bangla is now read from the page, also when you export text or convert to Word.
- **Italic and bold are kept when you edit text in pictures and scans.** Italic text stayed
  upright after editing, and plain text in some fonts turned bold. Both are now told far more
  surely.
- **Bangla lines with English words stay one line** when you edit them, also after you export
  and open the PDF again: English words and digits in another font made the line come apart.
- **Struck-through and underlined text in pictures is read.** Lines with a line through them were
  left out, large text with a thick line through it as well, and letters such as "p" and "g" that
  touch an underline were lost. Letters cut by the line are put right too ("thc" is "the").
- **Photos of a page are read better and sooner:** a white sheet on a dark desk no longer turns
  dark, the dark corners of a photo are no longer read as letters, and the sides of the sheet do
  not run into the text.
- **No more lost or doubled words** where the two reading engines saw a word a little apart:
  "$48" for "$48,300", or "A A" for "A".

## 0.25.0 (2026-12-23)

- **Grey and pale text is read.** Light grey text, as in many apps and websites, was taken for a
  watermark and came out in scattered pieces, or not at all. It is now read like any other text;
  watermarks such as "DRAFT" are still read on their own, and grey text that lies on one stays.
- **Tables in pictures are read row by row**, so copied text keeps each row together.
- **Fewer stray signs:** icons in menus and side bars, boxes to tick, and the edges of buttons are
  no longer read as letters such as "©", "@", "(a)" or "]". Codes such as INV-20419 keep their
  capitals.
- **Search finds curly quotes and dashes** when you type straight ones, and the other way round:
  "it's" finds "it’s", and 4-9 finds 4–9.

## 0.24.0 (2026-12-23)

- **Small text in screenshots is read far better.** Pictures whose letters are only a few pixels
  high, such as screenshots of apps, error messages and code, are now drawn larger before they are
  read. A screenshot made small on the page could lose two thirds of its words; now it is read as
  well as at full size, with fewer wrong letters and numbers.
- **Pictures added to a PDF that was read before are read too.** In a PDF exported from PDF Studio,
  or one another program had read, the text of new pictures was not read at all. Now only the
  pictures read then are left as they are.
- **Fewer stray signs** in English pictures: rings and dots are no longer taken for Bangla digits.
- **Notes float over the page.** Messages such as "updated to version" or "Reading the text in the
  pictures" now pop up under the top bar, so the toolbar and the page no longer move down.
- **Take steps out of the edit history.** Each step has a × (or press Delete on it). Taking out the
  step shown goes back to the one before it.

## 0.23.0 (2026-12-22)

- **Text that runs up, down or upside down is read.** The name beside a chart's axis, narrow table
  headers, a book's spine and pages scanned sideways or upside down can now be selected, copied,
  searched and exported, in English and Bangla. So can signs with their letters one below the
  other. Before, such text was missing or left stray letters among the rest.
- **Text at a slant is read as well:** the names below a chart's bars, stamps, and watermarks
  such as "DRAFT" across a page. The text that a watermark covers is read without it. Photos of a
  page held at an angle of up to 20 degrees are straightened first.
- **Letters at the very edge of a picture are kept.** In cropped screenshots, Bangla words that
  touched the edge could be missing.
- **Pictures of nearly every format.** Besides JPG, PNG, WebP, GIF and BMP you can now add TIFF
  (scans with many pages too), HEIC and HEIF from iPhones, AVIF, JPEG XL, JPEG 2000, SVG, icons,
  Photoshop files, TGA, PCX, QOI, PNM and the raw photos of cameras. Their text is read as in all
  others, on every system and without the internet.
- **Signs and boards on photos are read** on their own, without the leaves and stones around them.
  Photos without text are done sooner.
- **Fewer wrong signs:** the answers A, B, C, D of a question, brackets in program code, Bangla
  years, and tables of numbers that come after a Bangla page.
- **Selecting text in one place takes nothing from another.** Columns that stand close together
  are kept apart, each paragraph is selected as a whole before the one beside it, and a label that
  runs up the page is selected along itself.
- **Large headings beside small print** come out whole: "BIG NEWS", not "B G N EWS".
- **Single numbers in tables and charts** are found more often, and columns of digits no longer
  leave stray signs.
- **Converting a page scanned sideways** gives a level page in Word and lines in the right order in
  text files.
- The button that reads the text of a picture is only an icon now; its name shows when the pointer
  rests on it.
- Pages you have opened before are read once more, to get the better text.

## 0.22.0 (2026-12-21)

- **The text in a picture you add is read straight away.** Once the picture is in place and you
  click elsewhere, or click **Read text** under it, it becomes part of the page. Its text can then
  be selected, copied, searched, edited and moved at once: no need to export the PDF and open it
  again. The same happens after you move a picture, and the text you changed in it goes along.
- **Read the text in every picture at once.** The new button next to **Search** reads all the
  pictures of the PDF, page by page; click it again to stop. Every picture is read now, also small
  ones and pages with very many: only pictures too small to hold a letter are left out.
- **Read text works on the PDF's own pictures too.** Select one with **Select and move** and click
  **Read text** to read it now.
- **Install from the terminal** has its own page, behind a button in the README.
- **What's new** shows the two latest versions, and the note after an update goes away by itself.
- **Suggest / Report** in **About** writes to us about an idea or a problem.

## 0.21.0 (2026-12-21)

- **Exported PDFs carry the text of their pictures.** When you export a PDF, the text read from
  its scans, photos and screenshots is written into it, invisibly, so it can be selected and
  searched in every PDF program. There is no separate conversion for this any more: **Searchable
  PDF** is gone from **Convert**. Pages you have opened before are ready at once.
- **Numbers and labels in pictures are read more exactly:** "1O5" becomes 105, "64 G8" becomes
  64 GB, and a label stays apart from its value, as in "No: BX0583216", without the label twice.
- **Install with one command.** The README has a command for Windows, Mac and Ubuntu that
  downloads and installs the newest version from the terminal.
- The user manual's contents list leads to every section again.

## 0.20.0 (2026-12-21)

- **Scans you have opened before are ready at once.** What was read from their pictures is kept on
  this computer, so selecting, copying and searching the text of a scanned book opened again
  takes a second or two instead of ten or more per page.
- **Searching a scanned PDF is about twice as fast:** several pages are read at the same time.
- **The window no longer stutters while scans are read.** The pictures are made ready to be read
  in the background, and scrolling through a scanned book stays smooth.
- **Large PDFs open faster.** A 94 MB textbook shows its first page in under 1.5 seconds instead of
  over 4.5.

## 0.19.0 (2026-12-21)

- **English text and numbers in pictures are read even more exactly.** A second reading engine
  reads every piece of English text once more, and the two readings correct each other. About
  half of the mistakes that were left are gone: amounts in blurry receipts and photos ("165.00",
  not "165.68"), table cells, row numbers, buttons such as **Retry**, and English words between
  Bangla ones.
- Reading English pictures takes about as long as before. The app is about 22 MB larger.

## 0.18.0 (2026-12-21)

- **Text in pictures is read far more exactly**, in English and Bangla. This helps selecting,
  copying, searching, **Edit existing text** and converting scans.
- **Numbers, tables, receipts, forms and charts:** every cell and label is also read on its own, so
  far fewer decimal points, times and single numbers are lost.
- **Coloured buttons, table headers, dark screenshots and faint grey text** are read too.
- Small and blurry pictures, such as screenshots and compressed scans, no longer come out garbled.
- Pages scanned or photographed at a slight angle are straightened before they are read.
- Joined Bangla letters such as ন্ত, ণ্ঠ and ষ্ট, and the mark ঁ, are checked with the built-in
  dictionary. Bangla and English on one line are told apart better.
- Reading no longer hangs when the computer is short of memory for a picture.

## 0.17.0 (2026-12-20)

- **Select and move takes hold of everything on the page:** not only what you added, but also the
  text, pictures, drawings and notes the PDF had already. Drag to move, or press Delete to remove.
- **Work on several items at once:** drag a box around them, Shift-click them, or press
  Ctrl/⌘ + A for the whole page. The arrow keys move them in small steps.
- Text on a picture, a coloured box or in a frame moves along with it.
- **Selecting text in pictures is exact.** A drag that starts or ends beside the words, between
  lines or in the margin no longer selects half the page or nothing.
- **Edit existing text** works on the text in every picture, not only on fully scanned pages. The
  new text gets a font like the one in the picture, bold where that was bold.
- No faint traces of old letters are left around replaced text on small page views.
- The note **Reading the text in pictures…** no longer covers the page.

## 0.16.0 (2026-12-20)

- **Select text inside pictures.** Scans, photos and screenshots in a PDF are read on your
  computer, in Bangla and English. Select, copy and search their words like any other text.
- **Images to PDF** makes the text in the pictures selectable in every PDF program, not only in
  PDF Studio. The new **Searchable PDF** under **Convert** does the same for a PDF you have.
- **Scans read better:** photos with shadows, light text on dark pages, posters, and pages with
  Bangla and English together. This also helps **Edit existing text** and converting scans.
- **135 built-in fonts**, up from 49. Search the font list by name, also by the name of a Microsoft
  Office font: typing Calibri finds the free font that matches it.
- **Get more fonts:** add any of the 2,000 fonts of Google Docs from the font list. Each one is
  downloaded when you add it, and works offline from then on.
- **Dropper** next to every colour choice: click anywhere on the screen to take that exact colour.
  On Linux it takes colours from the PDF Studio window.
- The **width of the pen, shapes and eraser** is a slider from narrow to wide. A selected drawing
  shows the new width while you move it.
- **Tidier toolbars:** buttons that belong together stand together, and the text tools fit on one
  row.

## 0.15.0 (2026-12-20)

- **Your work is kept at once.** Every change is stored on your computer as soon as you make it.
  After a crash or a power cut, PDF Studio opens your PDFs again with everything you did.
- **Edit history:** a button in the toolbar lists every step. Click one to see the PDF as it was
  then, and go back or forward as you like. The history is still there the next time.
- **Export** takes the place of **Save as**: it writes your work to a PDF file. If you close a PDF
  without exporting, your changes wait under **Not exported yet** on the start screen.
- **Eraser** for pen drawings: it appears next to the pen. Erase only the part you move over, or
  the whole line you touch.
- Edited text no longer turns into small boxes in the saved PDF or in **Organize pages**. This
  happened to letters that the PDF's own font does not have.
- **Edit existing text** opens the whole line when the PDF joins letters such as ff, fi and ffi.
  Before, it opened only a piece of the line.
- Clicking text you changed and saved shows the new text, not the old text under it.
- Your edits stay editable after a look at **Organize pages**, if you change no pages there.
- Text you are still typing is kept when you export (also with Ctrl/⌘ + S), close a tab or quit.
- **Organize pages** keeps the PDF's **Contents** list when you rotate, move, delete, extract or
  split pages. **Add PDFs** adds the contents of the other files too.
- Links between pages still lead to the right page after you organize pages. Before, they stopped
  working, and a link to a deleted page could leave that page hidden in the file.

## 0.14.0 (2026-12-19)

- **Contents:** the sidebar has a second tab with the sections of a book or document. Click one to
  go there; the section you are reading is marked.
- Links in a PDF work: to other pages, and to web pages and e-mail addresses. After a jump, a
  small button takes you back to the page you came from.
- **Print** (Ctrl/⌘ + P), also with marks you have not saved yet.
- A PDF opens at the page where you stopped reading, and tabs keep their page.
- **Document details:** the size, pages, title, author and dates of a PDF.
- Zoom is now next to the book view and full screen buttons at the bottom right, also in full
  screen. Click the percentage for more sizes. The buttons hide while the pointer rests.
- **Editing existing text** changes only the text. The page behind it stays exactly as it was: no
  more boxes or smudges on tables, coloured cells, pictures and lines close together, also while
  you type. Saved text keeps the spaces of the PDF's own font, which could turn into small boxes.
- **Edit** has each tool in one place: everything you add to a page is under **Insert**.
- Mac: the app icon keeps the colours of your theme when PDF Studio is closed, and in Finder and
  Launchpad. If you updated from an older version, allow it once under **?** → **Themes**.

## 0.13.0 (2026-12-19)

- **Dictionary:** select a word or phrase in a PDF and click the small button above it to see what
  it means. **BN** and **EN** switch between Bangla and English. It knows English and Bangla words,
  their forms, and phrases, and works without internet.
- PDF Studio is now a PDF app for your system: it is listed under **Open with** and can be chosen as
  the default app for PDFs. A PDF opened this way gets a tab in the window that is already open.
- PDF to pictures is one **Images** choice now, with PNG, JPG, WebP, TIFF, BMP and GIF. The
  automatic format picks JPG for photos and scans, and PNG for text and drawings.
- When converting a PDF, choose **All** pages, or **Custom** to type the page numbers.
- Mac: the separate **Uninstall PDF Studio** app is gone. To remove PDF Studio, move it to the
  Trash. The old uninstaller is removed after the update; your Mac may ask for your password once.

## 0.12.0 (2026-12-19)

- **Insert** in Edit mode: pictures, equations, text boxes, notes and shapes, placed in the middle
  of the page you are looking at.
- Equations: type one or build it from fractions, roots, sums, integrals, matrices and more, with
  a live preview. Double-click an equation to change it. The **Ω** button adds mathematical signs
  and Greek letters to any text.
- Selected items have handles to resize them and a **×** to remove them, so the delete button in
  the toolbar is gone. The Delete key still works.
- Scanned pages, and pages whose letters are only drawn shapes (many Bangla books), are now read
  on your computer, in Bangla and English. Their text can be clicked and replaced in **Edit**, and
  it comes along when you convert them to Word or text instead of leaving blank pages.
- Replaced text keeps the PDF's own font, also when that font is not installed on your computer.
- Moving replaced text no longer brings the old text back at its first place.
- PDF to Word: tables drawn with lines keep their rows, columns, merged cells and colours, and
  formulas, charts and drawings are kept as pictures. Sideways pages keep their text.
- Tables also come along to OpenDocument, text, Markdown and web pages.
- Bangla text from PDFs has its spaces in the right places.
- The Convert screen has the look of the rest of the app: choose **From PDF** or **To PDF**, then
  a format. You can convert only some pages of a PDF.
- 49 built-in font families: Noto Sans Math is new.

## 0.11.0 (2026-12-18)

- 48 font families come with the app, so they work on every computer without installing
  anything: the fonts of the Google Docs menu (Roboto, Lora, Montserrat, Merriweather, Playfair
  Display, Caveat and more), fonts with the same letter widths as Calibri, Cambria, Arial, Times
  New Roman, Courier New and Georgia (Word documents keep their layout), popular fonts such as
  Open Sans, Lato, Poppins and Inter, and Bangla fonts.
- Bangla fonts: Noto Sans Bengali, Noto Serif Bengali, Hind Siliguri, Baloo Da 2, Tiro Bangla,
  Anek Bangla, Galada, Atma and Mina. They have their own group in the font list.
- Bangla text can be added and replaced in **Edit**. Joined letters (ক্ষ, শ্র, ন্ধ্য…), vowel
  signs and র-ফলা are drawn correctly in the saved PDF, and the text can be copied and searched
  as real Bangla words.
- Bangla typed in a font without Bangla letters, such as Helvetica or Times, uses a matching Bangla
  font for those words instead of turning into "?". Other languages use Noto fonts the same way.
- Bangla text in a PDF can be clicked and replaced as whole lines, and the cover hides all of
  the old letters, including vowel signs that reach past the line.
- Bangla that an older PDF stores in drawing order ("িক" for "কি") is put back in typing order
  when you edit it or convert the PDF to text, Word or HTML.
- Page numbers, headers, footers and watermarks can be written in Bangla and other languages.

## 0.10.0 (2026-12-18)

- A simpler Convert screen: choose **From** and **To** in two lists, and add your file right
  below.
- PDF to Excel is gone. It only worked for the simplest tables.
- PDF to Word keeps much more of the original: highlights, shaded table cells, nested and
  numbered lists, tables whose text wraps, superscript and subscript, headers, footers and page
  numbers, and page breaks where the PDF has them.
- PDF to Word with **Exact layout** no longer hides text behind coloured areas or shifts it down
  the page.
- Bullets and ticks from Word files (•, ▪, ✓, ➢) no longer go missing in Word, OpenDocument and
  PowerPoint files made from a PDF.
- Bangla and other Indian scripts come out as real words when a PDF is converted to text, Word or
  HTML, and are found by search.
- PDF to text, Markdown and HTML keep lists, tables and headings, and drop repeated page headers
  and footers.
- Photos taken sideways on a phone are no longer turned when made into a PDF.
- PDF to OpenDocument without LibreOffice makes a real .odt file.
- Edited text keeps its exact colour: black text no longer turns grey.
- Page numbers, headers and footers are light on dark pages, so they can be read.
- **Write a document** starts empty, ready to type the title.
- Password-protected PDFs open for reading and search; **Edit** and **Organize** say why they are
  not available, instead of losing your changes when you save.

## 0.9.2 (2026-12-18)

- The name of a button near the edge of the window is no longer cut off.
- Linux: the text in dropdowns can be read in every theme.
- Linux: the title bar and the icon in the dock now follow your theme.

## 0.9.1 (2026-12-18) [Windows, Linux]

- PDF Studio is back on Windows and Linux, with everything the Mac app can do: edit mode, themes,
  create, convert, book view, full screen and automatic updates.
- Small downloads: add LibreOffice with one click from the Convert screen when you need it.
- Saving on Linux adds .pdf to the name when you leave it out.

## 0.9.0 (2026-12-17)

- Book view: two pages side by side, with the new button at the bottom right of the page.
- Full screen: only the PDF, on the whole screen (Ctrl/⌘ + Shift + F). It also works together with
  the book view. The arrow keys turn the pages and Esc ends it.
- The arrow button now hides the whole toolbar together with the Edit ribbon. A small handle at the
  top brings them back.
- The search button is now in the toolbar. The search box is smaller, closes when you click
  anywhere else, and you can drag its bottom-left corner to resize it.
- Click the logo to go to the start screen; your PDFs stay open in their tabs.
- Cleaner start screen, without the buttons at the top.
- Updates are only offered when there is something new for your system.

## 0.8.0 (2026-12-17)

- The logo and the Dock icon now take the colours of your theme, including your own themes.
- New Mac installer with options: the full installation, or only the app without LibreOffice.
- Add LibreOffice later with one click from the Convert screen. A stopped download continues
  where it left off.
- Basic conversions without LibreOffice: PDF to Word and Excel, and .docx and .txt to PDF.
- PDF Studio is now protected against being deleted by accident: macOS asks for your password.
- Uninstall easily: open Uninstall PDF Studio in Applications, or use Preferences.
- Much smaller updates: LibreOffice is no longer downloaded again with every new version. If you
  update from 0.7.0 inside the app, add LibreOffice once from the Convert screen.
- About page: the people behind PDF Studio, and a way to send a suggestion or leave a star.

## 0.7.0 (2026-12-15)

- New ? button at the top right: themes, preferences, updates, keyboard shortcuts and what's new.
- 11 themes: Daylight, Sakura, Mint, Sky, Paper, Midnight, Magenta, Ocean, Forest, Ember and Graphite.
- Make your own themes: pick the colours and see them on the whole window right away.
- Automatic updates: PDF Studio tells you about new versions and what they bring. Choose to be
  asked, to download in the background, to install when you quit, or to turn it off.
- Recent files on the start screen (optional).
- Preferences for how PDFs open, page thumbnails and reduced motion.

## 0.6.1 (2026-12-14)

- Compact toolbars: buttons show icons, with their name and shortcut when you point at them.

## 0.6.0 (2026-12-14)

- Text formatting in Edit mode: fonts, size, bold, italic, underline, spacing, case and colours.
- Use any font installed on your computer.
- Floating search with every match listed (Ctrl/⌘ + F).
- Replaced text keeps the look of the original, also on slides and coloured pages.
- Better PDF to Word: page colours, underlines and line spacing are kept.

## 0.5.0 (2026-12-13)

- Create PDFs: blank pages, a written document, or several files combined into one.
- Page numbers, headers, footers and watermarks.
