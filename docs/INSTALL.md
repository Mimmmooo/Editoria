# Install Editoria from the terminal

One command downloads the newest version of Editoria and installs it, with nothing else to download. Paste the command for your computer and press Enter. Run it again later to update, after closing Editoria.

[Windows](#windows) · [Mac](#mac) · [Ubuntu or Debian](#ubuntu-or-debian) · [Back to Editoria](../README.md)

## Windows

Windows 10 or 11. Open **PowerShell** from the Start menu.

```powershell
$ProgressPreference = 'SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$list = "$env:TEMP\editoria.json"; $setup = "$env:TEMP\editoria-setup.exe"
Invoke-WebRequest https://github.com/Mimmmooo/Editoria/releases/latest/download/latest-windows.json -OutFile $list -UseBasicParsing
$url = (Select-String -Path $list -Pattern 'https://[^"]*_x64-setup\.exe').Matches[0].Value
Invoke-WebRequest $url -OutFile $setup -UseBasicParsing
Start-Process $setup -ArgumentList '/S' -Wait; Remove-Item $list, $setup
```

## Mac

Apple Silicon or Intel. Open **Terminal** from Applications → Utilities. It asks for your Mac password, and installs the document converter (LibreOffice) too.

```bash
a=$([ "$(sysctl -n hw.optional.arm64 2>/dev/null)" = 1 ] && echo aarch64 || echo x64)
url=$(curl -fsSL https://github.com/Mimmmooo/Editoria/releases/latest/download/latest-darwin.json | grep -o "https://[^\"]*_${a}\.app\.tar\.gz" | head -n 1)
curl -fL "${url%.app.tar.gz}.pkg" -o /tmp/Editoria.pkg && sudo installer -pkg /tmp/Editoria.pkg -target /
rm -f /tmp/Editoria.pkg
```

## Ubuntu or Debian

Ubuntu 24.04 or newer, or Debian 13. Open **Terminal**. It asks for your password.

```bash
url=$(curl -fsSL https://github.com/Mimmmooo/Editoria/releases/latest/download/latest-linux.json | grep -o 'https://[^"]*_amd64\.deb' | head -n 1)
curl -fL "$url" -o /tmp/editoria.deb && sudo apt install -y /tmp/editoria.deb
rm -f /tmp/editoria.deb
```

Then open **Editoria** from the Start menu, Applications or your apps. A copy installed as PDF Studio (up to version 0.29) is replaced, and keeps your settings.

No installing at all? Use Editoria in your browser at [editoriapdf.pages.dev](https://editoriapdf.pages.dev).
