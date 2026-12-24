# Sends real keyboard or mouse input for the Windows tests, then prints the
# title of the window that has focus.
param([switch]$Shortcut, [switch]$Escape, [int]$X = -1, [int]$Y = -1)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class TestInput {
  [DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags, int x, int y, uint data, UIntPtr extra);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder text, int size);
  public static string Focused() { var text = new StringBuilder(256); GetWindowText(GetForegroundWindow(), text, 256); return text.ToString(); }
}
'@
if ($X -ge 0) {
  [void][TestInput]::SetCursorPos($X, $Y); Start-Sleep -Milliseconds 100
  [TestInput]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 50
  [TestInput]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
}
[int[]]$keys = @()
if ($Shortcut) { $keys = 0x11, 0x10, 0x44 } elseif ($Escape) { $keys = @(0x1B) }
foreach ($key in $keys) { [TestInput]::keybd_event($key, 0, 0, [UIntPtr]::Zero) }
[array]::Reverse($keys)
foreach ($key in $keys) { [TestInput]::keybd_event($key, 0, 2, [UIntPtr]::Zero) }
Start-Sleep -Milliseconds 500
[TestInput]::Focused()
