<#
PowerShell script to create the application database and user, and import the SQL dump.

Usage examples:
  .\scripts\setup-db.ps1 -AdminUser root -AdminPassword '' -AppUser appuser -AppPassword apppass -DbName electronics_ecommerce

If AdminPassword is empty, the script will connect without a password (common for XAMPP).
#>

param(
    [string] $AdminUser = 'root',
    [string] $AdminPassword = '',
    [string] $AppUser = 'appuser',
    [string] $AppPassword = 'strongpassword',
    [string] $DbName = 'electronics_ecommerce',
    [string] $SqlDumpPath = '..\database\electronics_ecommerce.sql'
)

function Test-MySQLExists {
    return (Get-Command mysql -ErrorAction SilentlyContinue) -ne $null
}

if (-not (Test-MySQLExists)) {
    Write-Error "mysql.exe not found in PATH. Ensure MySQL (from XAMPP) is on your PATH or run this script from a shell that has mysql available."
    exit 2
}

# Build admin auth args
$adminArgs = "-u $AdminUser"
if ($AdminPassword -ne '') { $adminArgs += " -p$AdminPassword" }

$createSql = @"
CREATE DATABASE IF NOT EXISTS `$DbName`;
CREATE USER IF NOT EXISTS '$AppUser'@'localhost' IDENTIFIED BY '$AppPassword';
GRANT ALL PRIVILEGES ON `$DbName`.* TO '$AppUser'@'localhost';
FLUSH PRIVILEGES;
"@

Write-Host "Creating database and user (if needed)..."
& mysql $adminArgs -e $createSql

if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to create database or user. Check admin credentials and mysql availability."
    exit $LASTEXITCODE
}

# Import SQL dump using app user credentials
$appArgs = "-u $AppUser"
if ($AppPassword -ne '') { $appArgs += " -p$AppPassword" }

if (-Not (Test-Path $SqlDumpPath)) {
    Write-Error "SQL dump not found at path: $SqlDumpPath"
    exit 3
}

Write-Host "Importing SQL dump into database '$DbName'..."
# Use redirection to feed the file to mysql
& mysql $appArgs $DbName < $SqlDumpPath

if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to import SQL dump."
    exit $LASTEXITCODE
}

Write-Host "Done. Database '$DbName' is ready and user '$AppUser' has privileges."
