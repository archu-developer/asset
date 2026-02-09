# PowerShell script to fix remaining frontend issues in BranchList.tsx

$filePath = "c:\Trainee\Asset\Assets_Management_UI\src\pages\Branches\BranchList.tsx"
$content = Get-Content $filePath -Raw

# Fix 1: Remove 'regions,' from modal props destructuring (line 30)
$content = $content -replace "regions,\s+districts", "districts"

# Fix 2: Remove Region creation logic from handleSubmit
$content = $content -replace "if \(type === 'REGIONS'\) \{[^\}]+await createRegion[^\}]+\} else if \(type === 'DISTRICTS'\)", "if (type === 'DISTRICTS')"

# Fix 3: Remove regionId from createDistrict call
$content = $content -replace "await createDistrict\(\{ name, regionId: Number\(parentId\) \}\)", "await createDistrict({ name })"

# Fix 4: Remove regions prop from modal call
$content = $content -replace "regions=\{regions\}\s+", ""

# Fix 5: Remove useGetRegionsQuery
$content = $content -replace "const \{ data: regions, isLoading: regionsLoading \} = useGetRegionsQuery\(\);\s+", ""

# Fix 6: Update activeTab type
$content = $content -replace "const \[activeTab, setActiveTab\] = useState<'REGIONS' \| 'DISTRICTS' \| 'BRANCHES'>\('REGIONS'\)", "const [activeTab, setActiveTab] = useState<'DISTRICTS' | 'BRANCHES'>('DISTRICTS')"

# Fix 7: Update stats array
$content = $content -replace "\{ name: 'Global Regions'[^\}]+\},\s+", ""

# Fix 8: Update loading check
$content = $content -replace "regionsLoading \|\| districtsLoading", "districtsLoading"

Set-Content $filePath $content -NoNewline
Write-Host "Frontend fixes applied successfully!"
