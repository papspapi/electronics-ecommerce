param(
    [int] $Port = 5500
)

Write-Host "Starting frontend static server on port $Port using npx serve..."

# Use npx so the user doesn't need a global install. This will prompt to install 'serve' if not present.
npx serve -l $Port .
