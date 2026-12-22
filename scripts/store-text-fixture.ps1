# Shows a window with selected Chinese text and presses the lookup shortcut.
# It stays open until the test stops it, so screen capture can read it too.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -Namespace Native -Name Keys -MemberDefinition '[DllImport("user32.dll")] public static extern void keybd_event(byte key, byte scan, uint flags, UIntPtr extra);'
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Reading sample'; $form.TopMost = $true
$form.StartPosition = 'Manual'; $form.Left = 40; $form.Top = 40; $form.Width = 640; $form.Height = 200
$box = New-Object System.Windows.Forms.TextBox
$box.Multiline = $true; $box.Dock = 'Fill'
$box.Text = -join ([char[]](0x6211, 0x559C, 0x6B22, 0x5B66, 0x4E60, 0x4E2D, 0x6587, 0x3002))
$box.Font = New-Object System.Drawing.Font('Microsoft YaHei', 40)
$form.Controls.Add($box)
$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 1000
$timer.add_Tick({
  $timer.Stop()
  $form.Activate(); [void]$box.Focus(); $box.SelectAll()
  foreach ($key in 0x11, 0x10, 0x44) { [Native.Keys]::keybd_event($key, 0, 0, [UIntPtr]::Zero) }
  foreach ($key in 0x44, 0x10, 0x11) { [Native.Keys]::keybd_event($key, 0, 2, [UIntPtr]::Zero) }
})
$form.add_Shown({ $form.Activate(); [void]$box.Focus(); $box.SelectAll(); $timer.Start() })
[System.Windows.Forms.Application]::Run($form)
