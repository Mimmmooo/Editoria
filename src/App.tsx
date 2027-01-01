import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { RefreshCw, Star } from "lucide-react";
import AppHeader from "./components/AppHeader";
import ConverterDialog from "./components/ConverterDialog";
import ConvertPage from "./components/convert/ConvertPage";
import CreatePage from "./components/create/CreatePage";
import HomeScreen from "./components/HomeScreen";
import ColorDropper from "./components/ColorDropper";
import HoverTips from "./components/HoverTips";
import Toast from "./components/Toast";
import SettingsDialog from "./components/settings/SettingsDialog";
import type { SettingsSection } from "./components/settings/sections";
import UpdateDialog from "./components/UpdateDialog";
import UnsavedChangesDialog from "./components/UnsavedChangesDialog";
import PdfViewer from "./components/viewer/PdfViewer";
import { useAutoUpdate } from "./hooks/useAutoUpdate";
import { usePdfOpener } from "./hooks/usePdfOpener";
import { useTheme } from "./hooks/useTheme";
import { quitApp, useUnsavedChangesGuard } from "./hooks/useUnsavedChangesGuard";
import { canWriteFiles } from "./lib/fileHandles";
import { openLink } from "./lib/links";
import { logError } from "./lib/log";
import { isDesktop, startUninstall } from "./lib/platform";
import { STAR_AFTER_LAUNCHES } from "./lib/preferences";
import { useConverterStore } from "./store/converterStore";
import { selectActiveDocument, useDocumentStore } from "./store/documentStore";
import { usePreferencesStore } from "./store/preferencesStore";
import { useUpdateStore } from "./store/updateStore";
import { useWorkStore } from "./store/workStore";

/** How long the note "Editoria was updated" stays. */
/** How long notes show at the top of the window; errors a little longer, to be read. */
const NOTICE_MS = 12_000;
const NOTE_MS = 4_000;
const ERROR_MS = 15_000;

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { dark, toggleTheme } = useTheme();
  const { openFromDialog, openBrowserFiles, openPickedFiles, openRecent } = usePdfOpener();
  const guard = useUnsavedChangesGuard();
  const activeDocument = useDocumentStore(selectActiveDocument);
  const error = useDocumentStore((state) => state.error);
  const restored = useWorkStore((state) => state.restored);
  const busy = useDocumentStore((state) => state.busy);
  const status = useDocumentStore((state) => state.status);
  const setError = useDocumentStore((state) => state.setError);
  const addDocuments = useDocumentStore((state) => state.addDocuments);
  // Convert and Create open on top of the PDFs or the start screen, and go back to the same one.
  const [base, setBase] = useState<"documents" | "home">("documents");
  const [tool, setTool] = useState<"convert" | "create" | null>(null);
  const view = tool ?? (activeDocument ? base : "home");
  const toggleTool = (next: "convert" | "create") =>
    setTool((current) => (current === next ? null : next));
  const show = (next: "documents" | "home") => {
    setBase(next);
    setTool(null);
  };
  const openings = useDocumentStore((state) => state.openings);
  useEffect(() => setBase("documents"), [openings]);

  // Settings, help and updates.
  useAutoUpdate();
  const [settings, setSettings] = useState<SettingsSection | null>(null);
  const update = useUpdateStore();
  const { lastVersion, skippedVersion, launches, starAnswered } = usePreferencesStore(
    (state) => state.preferences,
  );
  const updatePreferences = usePreferencesStore((state) => state.update);
  const justUpdated = lastVersion !== null && lastVersion !== __APP_VERSION__;
  const rememberVersion = useCallback(
    () => updatePreferences({ lastVersion: __APP_VERSION__ }),
    [updatePreferences],
  );
  useEffect(() => {
    if (lastVersion === null) rememberVersion();
  }, [lastVersion, rememberVersion]);
  // Notes go away by themselves after a while, unless the pointer is on them.
  const note = useDocumentStore((state) => state.note);
  const clearError = useCallback(() => setError(""), [setError]);
  const clearNote = useCallback(() => useDocumentStore.getState().setNote(""), []);
  const clearRestored = useCallback(() => useWorkStore.setState({ restored: [] }), []);
  // Asked again the next time the app starts.
  const [starLater, setStarLater] = useState(false);

  useEffect(() => {
    void useConverterStore.getState().refresh();
    const { preferences, update: change } = usePreferencesStore.getState();
    if (!preferences.starAnswered && preferences.launches <= STAR_AFTER_LAUNCHES) {
      change({ launches: preferences.launches + 1 });
    }
  }, []);
  const askForStar = !starAnswered && launches > STAR_AFTER_LAUNCHES && !justUpdated;

  const openSettings = useCallback((section: SettingsSection) => {
    useUpdateStore.getState().closePrompt();
    setSettings(section);
  }, []);
  const checkUpdates = useCallback(() => {
    openSettings("updates");
    if (isDesktop()) void useUpdateStore.getState().check(false);
  }, [openSettings]);

  // The macOS menu bar (Editoria → Settings…, Check for Updates…) and Ctrl/Cmd + comma.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key !== ",") return;
      event.preventDefault();
      openSettings("preferences");
    };
    window.addEventListener("keydown", onKeyDown);
    const menu = isDesktop()
      ? listen<string>("menu", ({ payload }) => {
          if (payload === "settings") openSettings("preferences");
          else if (payload === "check-updates") checkUpdates();
        })
      : null;
    menu?.catch((error: unknown) => logError("Could not listen to the menu bar:", error));
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      void menu?.then((stop) => stop()).catch(() => undefined);
    };
  }, [checkUpdates, openSettings]);

  // "Export before closing?" must not end up behind another window.
  const installNow = () => {
    setSettings(null);
    update.closePrompt();
    guard.requestQuit(() => void update.installAndRestart());
  };
  const uninstall = () => {
    setSettings(null);
    guard.requestQuit(() => {
      startUninstall().then(
        () => quitApp(false),
        (failure: unknown) => setError(String(failure)),
      );
    });
  };
  const asking = guard.prompt !== null;
  useEffect(() => {
    if (!asking) return;
    setSettings(null);
    useUpdateStore.getState().closePrompt();
    useConverterStore.getState().closeRequest();
  }, [asking]);

  // The desktop app uses the native dialog so files keep their path for saving; so does the
  // website where the browser lets it write into them.
  const openFiles = () => {
    if (isDesktop()) void openFromDialog();
    else if (canWriteFiles()) void openPickedFiles();
    else fileInputRef.current?.click();
  };

  return (
    <main className="app">
      <AppHeader
        dark={dark}
        onToggleTheme={toggleTheme}
        onOpen={openFiles}
        view={view}
        onConvert={() => toggleTool("convert")}
        onCreate={() => toggleTool("create")}
        onShowDocuments={() => show("documents")}
        onHome={() => show("home")}
        onRequestClose={guard.requestCloseDocument}
        updateVersion={update.version === skippedVersion ? null : update.version}
        onOpenSettings={openSettings}
        onCheckUpdates={checkUpdates}
      />

      <input
        ref={fileInputRef}
        className="file-input"
        type="file"
        multiple
        accept=".pdf,application/pdf"
        aria-label="Choose PDF files"
        onChange={(event) => {
          const files = event.currentTarget.files;
          if (files) void openBrowserFiles(Array.from(files));
          event.currentTarget.value = "";
        }}
      />

      {/* Notes show for a moment at the very top, over everything, so nothing below them moves. */}
      <div className="toasts">
        {error && (
          <Toast
            key={error}
            className="file-error"
            role="alert"
            ms={ERROR_MS}
            onTimeout={clearError}
          >
            <span>{error}</span>
            <button className="link-button" onClick={clearError}>
              Dismiss
            </button>
          </Toast>
        )}

        {note && (
          <Toast key={note} className="notice" role="status" ms={NOTE_MS} onTimeout={clearNote}>
            <span>{note}</span>
          </Toast>
        )}

        {status && (
          <div className="notice" role="status">
            <span>{status}</span>
          </div>
        )}

        {restored.length > 0 && (
          <Toast className="notice" role="status" ms={NOTICE_MS} onTimeout={clearRestored}>
            <span>
              Your changes to {restored.join(", ")} are back. <strong>Edit history</strong> in the
              toolbar shows every step.
            </span>
            <button className="link-button" onClick={clearRestored}>
              Dismiss
            </button>
          </Toast>
        )}

        {justUpdated && (
          <Toast className="notice" role="status" ms={NOTICE_MS} onTimeout={rememberVersion}>
            <span>Editoria was updated to version {__APP_VERSION__}.</span>
            <button
              className="link-button"
              onClick={() => {
                rememberVersion();
                openSettings("whats-new");
              }}
            >
              See what’s new
            </button>
            <button className="link-button" onClick={rememberVersion}>
              Dismiss
            </button>
          </Toast>
        )}

        {askForStar && view === "home" && !starLater && (
          <Toast
            className="notice"
            role="status"
            ms={NOTICE_MS}
            onTimeout={() => setStarLater(true)}
          >
            <Star size={16} />
            <span>Enjoying Editoria? A star on GitHub helps other people find it.</span>
            <button
              className="link-button"
              onClick={() => {
                updatePreferences({ starAnswered: true });
                openLink("repository");
              }}
            >
              Star on GitHub
            </button>
            <button
              className="link-button"
              onClick={() => updatePreferences({ starAnswered: true })}
            >
              No thanks
            </button>
          </Toast>
        )}
      </div>

      {view === "convert" && (
        <ConvertPage
          activeDocument={activeDocument}
          onOpenPdfs={(files) => {
            addDocuments(files, true);
            show("documents");
          }}
          onBack={() => setTool(null)}
        />
      )}

      {view === "create" && (
        <CreatePage
          activeDocument={activeDocument}
          onOpenPdfs={(files) => {
            addDocuments(files, true);
            show("documents");
          }}
          onShowDocument={() => show("documents")}
          onBack={() => setTool(null)}
        />
      )}

      {/* The viewer stays mounted behind the other screens, so zoom and mode are kept. */}
      <div className="view-documents" hidden={view !== "documents"}>
        {activeDocument && <PdfViewer key={activeDocument.id} document={activeDocument} />}
      </div>
      {view === "home" && (
        <div className="view-documents">
          <HomeScreen
            busy={busy}
            onOpen={openFiles}
            onConvert={() => setTool("convert")}
            onCreate={() => setTool("create")}
            onDropFiles={(files) => void openBrowserFiles(files)}
            onOpenRecent={(path) => void openRecent(path)}
          />
        </div>
      )}

      {guard.prompt && (
        <UnsavedChangesDialog
          prompt={guard.prompt}
          kept={guard.kept}
          busy={guard.exporting}
          onExport={guard.exportAll}
          onKeep={guard.keep}
          onDiscard={guard.discard}
          onCancel={guard.cancel}
        />
      )}

      {settings && (
        <SettingsDialog
          section={settings}
          onSectionChange={setSettings}
          onClose={() => setSettings(null)}
          onInstallUpdate={installNow}
          onUninstall={uninstall}
        />
      )}
      {!settings && !asking && <ConverterDialog />}
      {update.promptOpen && !settings && !asking && <UpdateDialog onInstall={installNow} />}
      {update.status === "installing" && (
        <div className="modal-backdrop">
          <div className="modal installing" role="alertdialog" aria-label="Installing the update">
            <RefreshCw className="spin" size={22} />
            <h2>Installing Editoria {update.version}…</h2>
            <p>This takes a moment. Please don’t turn off your computer.</p>
          </div>
        </div>
      )}

      {view === "home" && (
        <footer>Your files never leave this {isDesktop() ? "computer" : "device"}.</footer>
      )}
      <HoverTips />
      <ColorDropper />
    </main>
  );
}
