Write-Host "Starting safe pull for 'staff-panel'..."

# 1. Fetch latest updates
Write-Host "📡 Fetching remote branches..."
git fetch origin

# 2. Check for uncommitted changes
# We use --porcelain for a machine-readable output
$changes = git status --porcelain

if ($changes) {
    Write-Host "⚠️  Uncommitted changes detected."
    Write-Host "📦 Stashing these changes..."
    git stash save "Auto-stash before switching to staff-panel"
} else {
    Write-Host "✅ Working directory is clean."
}

# 3. Switch to the 'staff-panel' branch
$localBranch = git branch --list staff-panel

if ($localBranch) {
    Write-Host "🔄 Switching to existing local branch 'staff-panel'..."
    git checkout staff-panel
} else {
    Write-Host "✨ Branch not found locally. Creating 'staff-panel' from 'origin/staff-panel'..."
    git checkout -b staff-panel origin/staff-panel
}

# 4. Pull the latest code
Write-Host "⬇️  Pulling latest changes..."
git pull origin staff-panel

Write-Host "🎉 Success! You are now on the 'staff-panel' branch."