import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  CircleHelp,
  Download,
  Info,
  Keyboard,
  Palette,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { shortcutLabel } from "../lib/hoverTips";
import { openLink } from "../lib/links";
import { isDesktop } from "../lib/platform";
import { isTouchWebsite } from "../lib/screen";
import type { SettingsSection } from "./settings/sections";

interface HelpMenuProps {
  /** An update is waiting: shows a dot on the button and its version in the menu. */
  updateVersion: string | null;
  onOpenSettings: (section: SettingsSection) => void;
  onCheckUpdates: () => void;
}

/** The question-mark button in the header and its menu. */
export default function HelpMenu({ updateVersion, onOpenSettings, onCheckUpdates }: HelpMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="icon-button help-button"
        aria-label={updateVersion ? "Help and settings (update available)" : "Help and settings"}
      >
        <CircleHelp size={18} />
        {updateVersion && <span className="update-dot" />}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="menu" align="end" sideOffset={8} collisionPadding={12}>
          <DropdownMenu.Item className="menu-item" onSelect={() => onOpenSettings("themes")}>
            <Palette size={16} /> Themes
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => onOpenSettings("preferences")}>
            <SlidersHorizontal size={16} /> Preferences
            {!isTouchWebsite() && <kbd>{shortcutLabel("Mod+,")}</kbd>}
          </DropdownMenu.Item>
          {isDesktop() ? (
            <DropdownMenu.Item className="menu-item" onSelect={onCheckUpdates}>
              <RefreshCw size={16} /> Check for updates
              {updateVersion && <span className="menu-badge">{updateVersion}</span>}
            </DropdownMenu.Item>
          ) : (
            <DropdownMenu.Item className="menu-item" onSelect={() => openLink("download")}>
              <Download size={16} /> Get the desktop app
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Separator className="menu-separator" />
          <DropdownMenu.Item className="menu-item" onSelect={() => onOpenSettings("whats-new")}>
            <Sparkles size={16} /> What’s new
          </DropdownMenu.Item>
          {!isTouchWebsite() && (
            <DropdownMenu.Item className="menu-item" onSelect={() => onOpenSettings("shortcuts")}>
              <Keyboard size={16} /> Keyboard shortcuts
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Item className="menu-item" onSelect={() => onOpenSettings("about")}>
            <Info size={16} /> About Editoria
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
