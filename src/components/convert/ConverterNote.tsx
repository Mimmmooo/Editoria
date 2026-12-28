import { openLink } from "../../lib/links";
import { isDesktop } from "../../lib/platform";
import { selectConverterMissing, useConverterStore } from "../../store/converterStore";
import { ConverterProgressBar } from "../ConverterDialog";

/**
 * Shown where something needs LibreOffice and it is not there: says so, with a button to
 * install it, or the progress while it is being installed. On the website, where there is no
 * LibreOffice, the button leads to the desktop app.
 */
export default function ConverterNote({ task, children }: { task: string; children: string }) {
  const missing = useConverterStore(selectConverterMissing);
  const installing = useConverterStore((state) => state.installing);
  const ask = useConverterStore((state) => state.ask);
  if (!missing) return null;
  return (
    <div className="converter-note">
      {installing ? (
        <ConverterProgressBar />
      ) : (
        <>
          <span>{children}</span>
          {isDesktop() ? (
            <button className="link-button" onClick={() => ask({ task })}>
              Get LibreOffice
            </button>
          ) : (
            <button className="link-button" onClick={() => openLink("download")}>
              Get the desktop app
            </button>
          )}
        </>
      )}
    </div>
  );
}
