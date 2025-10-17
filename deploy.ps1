# 🚀 Script de Despliegue Rápido - Casino de Lujo

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  CASINO DE LUJO - DEPLOYMENT  " -ForegroundColor Yellow
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Verificar que existe el build
if (!(Test-Path "dist")) {
    Write-Host "❌ No se encontró la carpeta 'dist'. Ejecutando build..." -ForegroundColor Red
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Error en el build. Revisa los errores arriba." -ForegroundColor Red
        exit 1
    }
}

Write-Host "✅ Build encontrado en /dist" -ForegroundColor Green
Write-Host ""
Write-Host "📦 Contenido del build:" -ForegroundColor Cyan
Get-ChildItem dist -Recurse | Measure-Object -Property Length -Sum | ForEach-Object {
    Write-Host "   Archivos: $($_.Count)" -ForegroundColor White
    Write-Host "   Tamaño: $([math]::Round($_.Sum / 1MB, 2)) MB" -ForegroundColor White
}
Write-Host ""

Write-Host "🌐 OPCIONES DE DESPLIEGUE:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. 🟢 VERCEL (Recomendado)" -ForegroundColor Green
Write-Host "   - Ve a: https://vercel.com/new" -ForegroundColor White
Write-Host "   - Arrastra la carpeta 'dist' a la página" -ForegroundColor White
Write-Host "   - ¡Listo en 30 segundos!" -ForegroundColor White
Write-Host ""

Write-Host "2. 🔵 NETLIFY DROP" -ForegroundColor Cyan
Write-Host "   - Ve a: https://app.netlify.com/drop" -ForegroundColor White
Write-Host "   - Arrastra la carpeta 'dist' a la página" -ForegroundColor White
Write-Host "   - ¡Desplegado automáticamente!" -ForegroundColor White
Write-Host ""

Write-Host "3. 📦 SERVIDOR LOCAL" -ForegroundColor Magenta
Write-Host "   - Instala: npm install -g serve" -ForegroundColor White
Write-Host "   - Ejecuta: serve -s dist" -ForegroundColor White
Write-Host ""

Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$response = Read-Host "¿Quieres abrir Vercel para desplegar ahora? (S/N)"
if ($response -eq "S" -or $response -eq "s") {
    Write-Host "🚀 Abriendo Vercel..." -ForegroundColor Green
    Start-Process "https://vercel.com/new"
    
    Write-Host ""
    Write-Host "📁 Abriendo carpeta dist..." -ForegroundColor Green
    explorer.exe "dist"
    
    Write-Host ""
    Write-Host "✨ Instrucciones:" -ForegroundColor Yellow
    Write-Host "   1. Arrastra la carpeta 'dist' a la página de Vercel" -ForegroundColor White
    Write-Host "   2. Espera 30 segundos" -ForegroundColor White
    Write-Host "   3. ¡Tu casino estará online!" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "💡 Cuando estés listo:" -ForegroundColor Yellow
    Write-Host "   - La carpeta 'dist' contiene todo lo necesario" -ForegroundColor White
    Write-Host "   - Arrastra 'dist' a Vercel o Netlify" -ForegroundColor White
    Write-Host "   - ¡Es así de simple!" -ForegroundColor White
}

Write-Host ""
Write-Host "✅ ¡Todo listo para producción!" -ForegroundColor Green
Write-Host ""
