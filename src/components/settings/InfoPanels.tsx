import changelog from "../../../CHANGELOG.md?raw";
import { currentSystem, parseChangelog, releasesFor } from "../../lib/changelog";
import { Download, Globe, Mail, Star } from "lucide-react";
import { shortcutLabel } from "../../lib/hoverTips";
import { openLink, SUGGESTION_EMAIL } from "../../lib/links";
import { isDesktop } from "../../lib/platform";
import type { LinkName } from "../../lib/links";
import Logo from "../Logo";
import ReleaseList from "./ReleaseList";

/** The two latest versions: what changed lately, without a long list. */
const RELEASES = releasesFor(parseChangelog(changelog), currentSystem()).slice(0, 2);

export function WhatsNewPanel() {
  return <ReleaseList releases={RELEASES} />;
}

const SHORTCUTS: Array<{ group: string; keys: Array<[string, string]> }> = [
  {
    group: "Everywhere",
    keys: [
      ["Mod+S", "Export as PDF"],
      ["Mod+P", "Print"],
      ["Mod+Z", "Undo"],
      ["Mod+Shift+Z", "Redo"],
      ["Mod+,", "Open preferences"],
    ],
  },
  {
    group: "Reading",
    keys: [
      ["Mod+F", "Search"],
      ["Enter", "Next match"],
      ["Shift+Enter", "Previous match"],
      ["Mod++", "Zoom in"],
      ["Mod+-", "Zoom out"],
      ["Mod+0", "Zoom to 100%"],
      ["Alt+←", "Back to the page before a jump"],
      ["Mod+Shift+F", "Full screen"],
      ["Esc", "Leave full screen"],
    ],
  },
  {
    group: "Editing",
    keys: [
      ["Mod+B", "Bold"],
      ["Mod+I", "Italic"],
      ["Mod+U", "Underline"],
      ["Mod+Enter", "Finish a text box or note"],
      ["Delete", "Delete the selected mark"],
      ["Esc", "Cancel typing, or deselect"],
    ],
  },
];

export function ShortcutsPanel() {
  return (
    <>
      {SHORTCUTS.map(({ group, keys }) => (
        <section key={group}>
          <h3>{group}</h3>
          <dl className="shortcut-list">
            {keys.map(([keys, action]) => (
              <div key={keys}>
                <dt>{action}</dt>
                <dd>
                  <kbd>{shortcutLabel(keys)}</kbd>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  );
}

/** Other projects of the two authors that people can try, each with what it does. */
const OTHER_APPS: Array<{ link: LinkName; name: string; does: string }> = [
  { link: "namao", name: "Namao", does: "Downloads files, videos and torrents, fast" },
  { link: "trimistra", name: "Trimistra", does: "Plans your UIU trimester: exams, routines, fees" },
  { link: "perikit", name: "Perikit", does: "Sets up your keyboard, mouse and laptop light" },
];

export function AboutPanel() {
  return (
    <div className="about">
      <Logo size={72} />
      <strong>Editoria</strong>
      <span>Version {__APP_VERSION__}</span>
      <p>
        Made by{" "}
        <button className="link-button" onClick={() => openLink("mim")}>
          Selina Akter Mim
        </button>{" "}
        &amp;{" "}
        <button className="link-button" onClick={() => openLink("ayon")}>
          Hasibur Rahman Ayon
        </button>
      </p>
      {isDesktop() ? (
        <p>
          A free, open-source PDF app. Your files never leave this computer: Editoria only goes
          online to look for updates, which you can turn off, and to download LibreOffice or a font
          if you ask for it.
        </p>
      ) : (
        <p>
          A free, open-source PDF app. Your files never leave this device: the website does all its
          work in your browser and sends your files nowhere.
        </p>
      )}
      {isDesktop() ? (
        <div className="about-card">
          <Globe size={18} />
          <span className="setting-text">
            <strong>Editoria on the web</strong>
            <span>The same app in any browser, for computers without it.</span>
          </span>
          <button className="secondary-button" onClick={() => openLink("website")}>
            Open website
          </button>
        </div>
      ) : (
        <div className="about-card">
          <Download size={18} />
          <span className="setting-text">
            <strong>Editoria for your computer</strong>
            <span>
              Free for Windows, macOS and Linux. Works offline, converts with full layout.
            </span>
          </span>
          <button className="secondary-button" onClick={() => openLink("download")}>
            Get the app
          </button>
        </div>
      )}
      <div className="about-card">
        <Star size={18} />
        <span className="setting-text">
          <strong>Enjoying Editoria?</strong>
          <span>A star on GitHub helps other people find it.</span>
        </span>
        <button className="secondary-button" onClick={() => openLink("repository")}>
          Star on GitHub
        </button>
      </div>
      <div className="about-card">
        <Mail size={18} />
        <span className="setting-text">
          <strong>A suggestion or a problem?</strong>
          <span className="about-email">{SUGGESTION_EMAIL}</span>
        </span>
        <button className="secondary-button" onClick={() => openLink("suggestion")}>
          Suggest / Report
        </button>
      </div>
      <div className="about-apps">
        <strong>Also by us</strong>
        <ul>
          {OTHER_APPS.map(({ link, name, does }) => (
            <li key={link}>
              <button className="link-button" onClick={() => openLink(link)}>
                {name}
              </button>
              <span>{does}</span>
            </li>
          ))}
        </ul>
      </div>
      <p>
        Released under the MIT License. Built with LibreOffice, pdf.js, pdf-lib, Tauri, React and
        other open-source projects.
      </p>
    </div>
  );
}
