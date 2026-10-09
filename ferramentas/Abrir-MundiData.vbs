Option Explicit
Dim shell, fso, folder, command
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
folder = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName)) ' pasta MundiData3D
command = Chr(34) & folder & "\runtime\node.exe" & Chr(34) & " " & Chr(34) & folder & "\server.cjs" & Chr(34)
shell.Run command, 0, False
