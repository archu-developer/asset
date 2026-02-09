// Script to fix remaining frontend issues in BranchList.tsx
// Run this with: node fix-frontend.js

const fs = require('fs');
const path = require('path');

const filePath = 'c:\\Trainee\\Asset\\Assets_Management_UI\\src\\pages\\Branches\\BranchList.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix 1: Remove 'regions,' from modal props destructuring
content = content.replace(
    /const RegistrationModal = \(\{\s+isOpen,\s+onClose,\s+type,\s+regions,\s+districts/,
    'const RegistrationModal = ({ \n    isOpen, \n    onClose, \n    type, \n    districts'
);

// Fix 2: Remove Region creation logic from handleSubmit
content = content.replace(
    /if \(type === 'REGIONS'\) \{[^}]+await createRegion[^}]+\} else if \(type === 'DISTRICTS'\)/,
    "if (type === 'DISTRICTS')"
);

// Fix 3: Remove regionId from createDistrict call
content = content.replace(
    /await createDistrict\(\{ name, regionId: Number\(parentId\) \}\)/,
    'await createDistrict({ name })'
);

// Fix 4: Remove regions prop from modal call in main component
content = content.replace(
    /regions=\{regions\}\s+districts=/,
    'districts='
);

// Fix 5: Remove useGetRegionsQuery from main component
content = content.replace(
    /const \{ data: regions, isLoading: regionsLoading \} = useGetRegionsQuery\(\);\s+/,
    ''
);

// Fix 6: Update activeTab type
content = content.replace(
    /const \[activeTab, setActiveTab\] = useState<'REGIONS' \| 'DISTRICTS' \| 'BRANCHES'>\('REGIONS'\)/,
    "const [activeTab, setActiveTab] = useState<'DISTRICTS' | 'BRANCHES'>('DISTRICTS')"
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Frontend fixes applied successfully!');
