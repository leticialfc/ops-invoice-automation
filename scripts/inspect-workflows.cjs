const fs = require('node:fs');
const path = require('node:path');

const workflowsDir = path.resolve(__dirname, '../workflows');

const fields = [
  'documentId',
  'sheetName',
  'folderId',
  'fileId',
  'driveId',
  'workflowId',
  'errorWorkflow',
  'cachedResultUrl'
];

function inspect(obj, currentPath = '') {
  if (!obj || typeof obj !== 'object') return;

  for (const [key, value] of Object.entries(obj)) {
    const fieldPath = currentPath
      ? `${currentPath}.${key}`
      : key;

    if (fields.includes(key) || value?.__rl === true) {
      console.log(`  ${fieldPath}`);
    }

    if (value && typeof value === 'object') {
      inspect(value, fieldPath);
    }
  }
}

const files = fs.readdirSync(workflowsDir)
  .filter(file => file.endsWith('.json'));

for (const file of files) {
  const workflow = JSON.parse(
    fs.readFileSync(path.join(workflowsDir, file), 'utf8')
  );

  console.log(`\n--- ${file} ---`);

  for (const node of workflow.nodes) {
    inspect(node.parameters, node.name);
  }

  inspect(workflow.settings, 'settings');
}