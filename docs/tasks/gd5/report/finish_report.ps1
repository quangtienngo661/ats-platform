# Updates every field of the report in Word (page numbers, captions, the three tables of contents) and exports a PDF.
# Usage: powershell -File finish_report.ps1 <report.docx>
param([Parameter(Mandatory)][string]$Path)
$ErrorActionPreference = 'Stop'
$full = (Resolve-Path -LiteralPath $Path).Path
# Word works on a copy: if it fails, the report itself is neither locked nor marked as a file that crashed Word.
$copy = Join-Path ([IO.Path]::GetTempPath()) "report-$([guid]::NewGuid()).docx"
Copy-Item -LiteralPath $full $copy
$word = New-Object -ComObject Word.Application
$doc = $null
try {
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $doc = $word.Documents.Open($copy)
  # Captions first, then the tables that quote them; twice because the tables change the page count.
  foreach ($pass in 1, 2) {
    [void]$doc.Fields.Update()
    $doc.Repaginate()  # updating a list while Word is still laying out pages fails now and then
    foreach ($t in $doc.TablesOfContents) { $t.Update() }
    foreach ($t in $doc.TablesOfFigures) { $t.Update() }
  }
  $doc.Save()
  $doc.ExportAsFixedFormat([IO.Path]::ChangeExtension($copy, 'pdf'), 17)
  "pages: $($doc.ComputeStatistics(2)); toc: $($doc.TablesOfContents.Count); figures/tables lists: $($doc.TablesOfFigures.Count)"
} finally {
  # Without this a failed run leaves a hidden Word behind.
  if ($doc) { $doc.Close($false) }
  $word.Quit()
}
Move-Item -LiteralPath $copy $full -Force
Move-Item -LiteralPath ([IO.Path]::ChangeExtension($copy, 'pdf')) ([IO.Path]::ChangeExtension($full, 'pdf')) -Force
