# Lo ejecuta el Programador de tareas de Windows cada día a las 19:00 (listo antes de las 19:30).
$ErrorActionPreference = "Continue"
Set-Location "C:\Users\franc\Desktop\claude\formenterahub"
$log = "content\diario\ultimo-run.log"
$prompt = Get-Content "content\diario\TAREA.md" -Raw
& "C:\Users\franc\.local\bin\claude.exe" -p $prompt `
  --permission-mode acceptEdits `
  --allowedTools "Read" "Write" "Edit" "Glob" "Grep" "Bash(node:*)" "Bash(ffmpeg:*)" "Bash(ffprobe:*)" "Bash(date:*)" "Bash(ls:*)" "mcp__claude_ai_Firecrawl__firecrawl_search" "mcp__claude_ai_Firecrawl__firecrawl_scrape" "mcp__claude_ai_Gmail__search_threads" "mcp__claude_ai_Gmail__get_thread" *> $log
