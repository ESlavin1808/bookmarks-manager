Set WshShell = CreateObject("WScript.Shell")
Set FSO = CreateObject("Scripting.FileSystemObject")

' Папка, где лежит скрипт
scriptDir = FSO.GetParentFolderName(WScript.ScriptFullName)

' Запускаем Vite СКРЫТО (0 = не показывать окно)
WshShell.Run "cmd /c cd /d """ & scriptDir & """ && npm run dev", 0, False

' Ждём, пока сервер поднимется
WScript.Sleep 3000

' Открываем браузер
WshShell.Run "http://localhost:5173/"
