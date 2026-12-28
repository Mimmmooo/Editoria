; Versions up to 0.29 were called PDF Studio and installed into a folder of that name. Editoria
; installs into its own folder, so the old copy is removed first, quietly: its uninstaller takes
; away the program, its shortcuts and its entry in Settings -> Apps. Settings, recent files and
; work in progress stay, because they are kept under the app's identifier, which did not change.
; The shortcuts it had are made again under the new name, also by an update from inside the app,
; which otherwise leaves shortcuts alone.
Var OldStartMenuShortcut
Var OldDesktopShortcut
Var KeptUpdateMode

!macro NSIS_HOOK_PREINSTALL
  StrCpy $OldStartMenuShortcut 0
  StrCpy $OldDesktopShortcut 0
  ReadRegStr $R1 SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\PDF Studio" "UninstallString"
  ${If} $R1 != ""
    ${If} ${FileExists} "$SMPROGRAMS\PDF Studio.lnk"
      StrCpy $OldStartMenuShortcut 1
    ${EndIf}
    ${If} ${FileExists} "$DESKTOP\PDF Studio.lnk"
      StrCpy $OldDesktopShortcut 1
    ${EndIf}
    ; The value is the quoted path of uninstall.exe.
    StrCpy $R1 $R1 -1 1
    ${GetParent} $R1 $R2
    StrCpy $R3 0
    ${If} ${FileExists} "$R1"
      ExecWait '"$R1" /S _?=$R2' $R3
    ${EndIf}
    ; When the old copy could not be removed, it stays as it was, next to the new one.
    ${If} $R3 = 0
      Delete "$R1"
      RMDir "$R2"
      DeleteRegKey SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\PDF Studio"
      DeleteRegKey SHCTX "Software\${MANUFACTURER}\PDF Studio"
    ${EndIf}
  ${EndIf}
!macroend

; Tells Windows that Editoria opens PDFs: it is then listed under "Open with" and in
; Settings -> Apps -> Default apps. It does not take over .pdf by itself; the user chooses.
; The key names keep the old name, so that a choice made for PDF Studio still holds.
; SHCTX is the current user for this per-user installer.

!macro NSIS_HOOK_POSTINSTALL
  StrCpy $KeptUpdateMode $UpdateMode
  StrCpy $UpdateMode 0
  ${If} $OldStartMenuShortcut = 1
    Call CreateOrUpdateStartMenuShortcut
  ${EndIf}
  ${If} $OldDesktopShortcut = 1
    Call CreateOrUpdateDesktopShortcut
  ${EndIf}
  StrCpy $UpdateMode $KeptUpdateMode

  WriteRegStr SHCTX "Software\Classes\PDFStudio.pdf" "" "PDF document"
  WriteRegStr SHCTX "Software\Classes\PDFStudio.pdf\DefaultIcon" "" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\",0"
  WriteRegStr SHCTX "Software\Classes\PDFStudio.pdf\Application" "ApplicationName" "${PRODUCTNAME}"
  WriteRegStr SHCTX "Software\Classes\PDFStudio.pdf\shell\open\command" "" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\" $\"%1$\""
  WriteRegStr SHCTX "Software\Classes\.pdf\OpenWithProgids" "PDFStudio.pdf" ""

  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe" "FriendlyAppName" "${PRODUCTNAME}"
  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe\SupportedTypes" ".pdf" ""
  WriteRegStr SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe\shell\open\command" "" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\" $\"%1$\""

  WriteRegStr SHCTX "Software\PDFStudio\Capabilities" "ApplicationName" "${PRODUCTNAME}"
  WriteRegStr SHCTX "Software\PDFStudio\Capabilities" "ApplicationDescription" "Read, mark up, organize, create and convert PDFs."
  WriteRegStr SHCTX "Software\PDFStudio\Capabilities\FileAssociations" ".pdf" "PDFStudio.pdf"
  WriteRegStr SHCTX "Software\RegisteredApplications" "${PRODUCTNAME}" "Software\PDFStudio\Capabilities"

  ; SHCNE_ASSOCCHANGED: Explorer reads the list again.
  System::Call "shell32::SHChangeNotify(i 0x08000000, i 0x1000, p 0, p 0)"
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  DeleteRegValue SHCTX "Software\RegisteredApplications" "${PRODUCTNAME}"
  DeleteRegKey SHCTX "Software\PDFStudio"
  DeleteRegKey SHCTX "Software\Classes\Applications\${MAINBINARYNAME}.exe"
  DeleteRegValue SHCTX "Software\Classes\.pdf\OpenWithProgids" "PDFStudio.pdf"
  DeleteRegKey SHCTX "Software\Classes\PDFStudio.pdf"
  System::Call "shell32::SHChangeNotify(i 0x08000000, i 0x1000, p 0, p 0)"
!macroend
