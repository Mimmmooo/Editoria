/**
 * Basic PowerPoint conversions that need no LibreOffice: the words of a .pptx as PDF pages, one
 * for each slide, and a PDF as a .pptx with every page as a picture on its own slide.
 */
import JSZip from "jszip";
import type { BlocksPage } from "./basicOffice";
import { escapeXml, unescapeXml } from "./basicOffice";
import { partRelations } from "./basicSheets";
import type { TextBlock } from "./textLayout";

/** Points in an English Metric Unit, the unit of Office drawings. */
const EMU_PER_POINT = 12700;

/** The paragraphs of a text body (<a:p>), with line breaks. */
function paragraphs(xml: string): string[] {
  return [...xml.matchAll(/<a:p>([\s\S]*?)<\/a:p>|<a:p\s[^>]*>([\s\S]*?)<\/a:p>/g)]
    .map(([, plain, withAttributes]) =>
      [...(plain ?? withAttributes ?? "").matchAll(/<a:t>([^<]*)<\/a:t>|<a:br\b[^>]*\/>/g)]
        .map(([tag, text]) =>
          text === undefined ? (tag.startsWith("<a:br") ? "\n" : "") : unescapeXml(text),
        )
        .join("")
        .trim(),
    )
    .filter(Boolean);
}

/** The words of one slide, in the order of its shapes: title first, then the rest. */
function slideBlocks(xml: string, number: number): TextBlock[] {
  let title = "";
  const blocks: TextBlock[] = [];
  const shapes = xml.matchAll(/<p:sp>([\s\S]*?)<\/p:sp>|<a:tbl>([\s\S]*?)<\/a:tbl>/g);
  for (const [, shape, table] of shapes) {
    if (table !== undefined) {
      const rows = [...table.matchAll(/<a:tr\b[^>]*>([\s\S]*?)<\/a:tr>/g)].map(([, row]) =>
        [...row.matchAll(/<a:tc\b[^>]*>([\s\S]*?)<\/a:tc>|<a:tc\b[^>]*\/>/g)].map(([, cell]) =>
          paragraphs(cell ?? "").join("\n"),
        ),
      );
      if (rows.some((row) => row.some(Boolean))) blocks.push({ text: "", level: 0, rows });
      continue;
    }
    const placeholder = /<p:ph\b[^>]*\stype="(\w+)"/.exec(shape)?.[1];
    const lines = paragraphs(/<p:txBody>([\s\S]*?)<\/p:txBody>/.exec(shape)?.[1] ?? "");
    if (lines.length === 0) continue;
    if ((placeholder === "title" || placeholder === "ctrTitle") && !title) {
      title = lines.join(" ");
    } else if (placeholder === "subTitle") {
      blocks.push({ text: lines.join("\n"), level: 2 });
    } else if (!["sldNum", "dt", "ftr"].includes(placeholder ?? "")) {
      for (const line of lines) blocks.push({ text: line, level: 0 });
    }
  }
  return [{ text: title || `Slide ${number}`, level: title ? 1 : 3 }, ...blocks];
}

/** The words of a .pptx file, one page for each slide, and the size of its slides. */
export async function pptxToBlocks(
  bytes: Uint8Array,
): Promise<{ blocks: TextBlock[]; page: BlocksPage }> {
  let archive: JSZip;
  try {
    archive = await JSZip.loadAsync(bytes);
  } catch {
    throw new Error("This presentation could not be read.");
  }
  const presentation = await archive.file("ppt/presentation.xml")?.async("string");
  if (!presentation) throw new Error("This presentation could not be read.");
  const relations = await partRelations(archive, "ppt/presentation.xml");
  const size = /<p:sldSz\b[^>]*\scx="(\d+)"[^>]*\scy="(\d+)"/.exec(presentation);
  const page = size
    ? { width: Number(size[1]) / EMU_PER_POINT, height: Number(size[2]) / EMU_PER_POINT }
    : { width: 720, height: 405 };

  const blocks: TextBlock[] = [];
  let number = 0;
  for (const [tag] of presentation.matchAll(/<p:sldId\b[^>]*>/g)) {
    const id = /\sr:id="([^"]*)"/.exec(tag)?.[1];
    const path = id ? relations.get(id)?.path : undefined;
    const xml = path ? await archive.file(path)?.async("string") : undefined;
    if (!xml) continue;
    // Hidden slides are not shown, so they are not printed either.
    if (/<p:sld\b[^>]*\sshow="(0|false)"/.test(xml)) continue;
    number += 1;
    const [heading, ...rest] = slideBlocks(xml, number);
    blocks.push({ ...heading, ...(number > 1 && { newPage: true }) }, ...rest);
  }
  if (number === 0) throw new Error("This presentation has no slides.");
  return { blocks, page };
}

const NAMESPACES =
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const RELATIONSHIP = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const EMPTY_TREE =
  '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';

const relations = (entries: Array<[type: string, target: string]>) =>
  `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${entries
    .map(
      ([type, target], index) =>
        `<Relationship Id="rId${index + 1}" Type="${RELATIONSHIP}/${type}" Target="${target}"/>`,
    )
    .join("")}</Relationships>`;

/** The colours, fonts and effects every presentation needs, plain. */
const THEME = `${XML}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Editoria"><a:themeElements><a:clrScheme name="Editoria"><a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F2937"/></a:dk2><a:lt2><a:srgbClr val="F3F4F6"/></a:lt2><a:accent1><a:srgbClr val="4F46E5"/></a:accent1><a:accent2><a:srgbClr val="0EA5E9"/></a:accent2><a:accent3><a:srgbClr val="10B981"/></a:accent3><a:accent4><a:srgbClr val="F59E0B"/></a:accent4><a:accent5><a:srgbClr val="EF4444"/></a:accent5><a:accent6><a:srgbClr val="8B5CF6"/></a:accent6><a:hlink><a:srgbClr val="2563EB"/></a:hlink><a:folHlink><a:srgbClr val="7C3AED"/></a:folHlink></a:clrScheme><a:fontScheme name="Editoria"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Editoria"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;

/** Width and height of a PNG picture, from its header. */
function pngSize(png: Uint8Array): { width: number; height: number } {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

/**
 * A presentation with one picture on each slide, the size of the first one. Pictures of another
 * shape are fitted in and centred.
 */
export function picturesToPptx(pictures: Uint8Array[], title: string): Promise<Uint8Array> {
  if (pictures.length === 0) throw new Error("This PDF has no pages.");
  const first = pngSize(pictures[0]);
  // Slides are 10 inches across, or as tall when the pages are upright.
  const longest = 9144000;
  const landscape = first.width >= first.height;
  const slideWidth = landscape ? longest : Math.round((longest * first.width) / first.height);
  const slideHeight = landscape ? Math.round((longest * first.height) / first.width) : longest;
  // PowerPoint refuses slides outside these sizes.
  const clamp = (value: number) => Math.min(51206400, Math.max(914400, value));
  const [cx, cy] = [clamp(slideWidth), clamp(slideHeight)];

  const archive = new JSZip();
  const slides = pictures.map((picture, index) => {
    const size = pngSize(picture);
    const scale = Math.min(cx / size.width, cy / size.height);
    const width = Math.round(size.width * scale);
    const height = Math.round(size.height * scale);
    const x = Math.round((cx - width) / 2);
    const y = Math.round((cy - height) / 2);
    const number = index + 1;
    archive.file(`ppt/media/page${number}.png`, picture);
    archive.file(
      `ppt/slides/_rels/slide${number}.xml.rels`,
      relations([
        ["slideLayout", "../slideLayouts/slideLayout1.xml"],
        ["image", `../media/page${number}.png`],
      ]),
    );
    archive.file(
      `ppt/slides/slide${number}.xml`,
      `${XML}<p:sld ${NAMESPACES}><p:cSld><p:spTree>${EMPTY_TREE}<p:pic><p:nvPicPr><p:cNvPr id="2" name="Page ${number}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${height}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`,
    );
    return number;
  });

  const type = (name: string) => `application/vnd.openxmlformats-officedocument.${name}+xml`;
  const overrides: Array<[string, string]> = [
    ["/ppt/presentation.xml", type("presentationml.presentation.main")],
    ["/ppt/slideMasters/slideMaster1.xml", type("presentationml.slideMaster")],
    ["/ppt/slideLayouts/slideLayout1.xml", type("presentationml.slideLayout")],
    ["/ppt/theme/theme1.xml", type("theme")],
    ["/docProps/core.xml", "application/vnd.openxmlformats-package.core-properties+xml"],
    ...slides.map((number): [string, string] => [
      `/ppt/slides/slide${number}.xml`,
      type("presentationml.slide"),
    ]),
  ];
  archive.file(
    "[Content_Types].xml",
    `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${overrides
      .map(([part, contentType]) => `<Override PartName="${part}" ContentType="${contentType}"/>`)
      .join("")}</Types>`,
  );
  archive.file(
    "_rels/.rels",
    `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RELATIONSHIP}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
  );
  archive.file(
    "docProps/core.xml",
    `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${escapeXml(title)}</dc:title><dc:creator>Editoria</dc:creator></cp:coreProperties>`,
  );
  archive.file(
    "ppt/_rels/presentation.xml.rels",
    relations([
      ["slideMaster", "slideMasters/slideMaster1.xml"],
      ["theme", "theme/theme1.xml"],
      ...slides.map((number): [string, string] => ["slide", `slides/slide${number}.xml`]),
    ]),
  );
  archive.file(
    "ppt/presentation.xml",
    `${XML}<p:presentation ${NAMESPACES}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides
      .map((number) => `<p:sldId id="${255 + number}" r:id="rId${number + 2}"/>`)
      .join(
        "",
      )}</p:sldIdLst><p:sldSz cx="${cx}" cy="${cy}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
  );
  archive.file(
    "ppt/slideMasters/_rels/slideMaster1.xml.rels",
    relations([
      ["slideLayout", "../slideLayouts/slideLayout1.xml"],
      ["theme", "../theme/theme1.xml"],
    ]),
  );
  archive.file(
    "ppt/slideMasters/slideMaster1.xml",
    `${XML}<p:sldMaster ${NAMESPACES}><p:cSld><p:spTree>${EMPTY_TREE}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>`,
  );
  archive.file(
    "ppt/slideLayouts/_rels/slideLayout1.xml.rels",
    relations([["slideMaster", "../slideMasters/slideMaster1.xml"]]),
  );
  archive.file(
    "ppt/slideLayouts/slideLayout1.xml",
    `${XML}<p:sldLayout ${NAMESPACES} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${EMPTY_TREE}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`,
  );
  archive.file("ppt/theme/theme1.xml", THEME);
  return archive.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
