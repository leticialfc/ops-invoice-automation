const fs = require('node:fs');
const path = require('node:path');

const workflowsDir = path.resolve(__dirname, '../workflows');

const files = fs.readdirSync(workflowsDir)
  .filter(file => file.endsWith('.json'));

for (const file of files) {
  const filePath = path.join(workflowsDir, file);
  const workflow = JSON.parse(
    fs.readFileSync(filePath, 'utf8')
  );

  let removedCredentials = 0;

  for (const node of workflow.nodes) {
    if (node.credentials) {
      delete node.credentials;
      removedCredentials++;
    }
  }

  let sanitizedSheets = 0;

for (const node of workflow.nodes) {
  if (node.type !== 'n8n-nodes-base.googleSheets') {
    continue;
  }

  const params = node.parameters;

  if (params.documentId) {
    params.documentId = {
      __rl: true,
      mode: 'id',
      value: 'YOUR_SPREADSHEET_ID'
    };
  }

  if (params.sheetName) {
    const sheetName =
      params.sheetName.cachedResultName ||
      (params.sheetName.mode === 'name'
        ? params.sheetName.value
        : null);

    if (['Invoices', 'Error Logs'].includes(sheetName)) {
      params.sheetName = {
        __rl: true,
        mode: 'name',
        value: sheetName
      };
    } else {
      console.warn('Sheet requires manual review');
    }
  }

  sanitizedSheets++;
}

console.log(
  `${file}: ${sanitizedSheets} Google Sheets nodes processed`
);
const folderPlaceholders = {
  'Google Drive Trigger': 'YOUR_INCOMING_FOLDER_ID',
  'Move to Duplicates': 'YOUR_DUPLICATES_FOLDER_ID',
  'Move to Processed': 'YOUR_PROCESSED_FOLDER_ID',
  'Move to Manual Review': 'YOUR_MANUAL_REVIEW_FOLDER_ID'
};

let sanitizedDrive = 0;

for (const node of workflow.nodes) {
  if (!node.type.startsWith('n8n-nodes-base.googleDrive')) {
    continue;
  }

  const params = node.parameters;
  const placeholder = folderPlaceholders[node.name];

  for (const field of ['folderToWatch', 'folderId']) {
    const reference = params[field];

    if (!reference) continue;

    if (String(reference.value).includes('{{')) {
      continue;
    }

    if (!placeholder) {
      console.warn(`${node.name}: folder requires manual review`);
      continue;
    }

    params[field] = {
      __rl: true,
      mode: 'id',
      value: placeholder
    };

    sanitizedDrive++;
  }

  if (params.driveId) {
    const drive = params.driveId;

    if (drive.value === 'My Drive') {
      delete drive.cachedResultUrl;
      delete drive.cachedResultName;
    } else if (!String(drive.value).includes('{{')) {
      params.driveId = {
        __rl: true,
        mode: 'id',
        value: 'YOUR_DRIVE_ID'
      };
    }
  }
}

console.log(
  `${file}: ${sanitizedDrive} Google Drive folders sanitized`
);

function removeCachedUrls(obj) {
  if (!obj || typeof obj !== 'object') {
    return 0;
  }

  let removed = 0;

  for (const key of Object.keys(obj)) {
    if (key === 'cachedResultUrl') {
      delete obj[key];
      removed++;
    } else {
      removed += removeCachedUrls(obj[key]);
    }
  }

  return removed;
}

const removedUrls = removeCachedUrls(workflow);

console.log(
  `${file}: ${removedUrls} cached URLs removed`
);

let sanitizedEmails = 0;

for (const node of workflow.nodes) {
  const params = node.parameters;

  if (
    file === 'error-handler.json' &&
    typeof params?.sendTo === 'string' &&
    !params.sendTo.includes('{{')
  ) {
    params.sendTo = 'operations@example.com';
    sanitizedEmails++;
  }
}

console.log(
  `${file}: ${sanitizedEmails} email recipients sanitized`
);

const workflowPlaceholders = {
  'OPS - PDF Processing': 'YOUR_PDF_PROCESSING_WORKFLOW_ID',
  'Ops Invoice Automation': 'YOUR_INVOICE_AUTOMATION_WORKFLOW_ID'
};

let sanitizedWorkflows = 0;

for (const node of workflow.nodes) {
  const reference = node.parameters?.workflowId;

  if (!reference) continue;

  const target = reference.cachedResultName;
  const placeholder = workflowPlaceholders[target];

  if (!placeholder) {
    console.warn(
      `${node.name}: workflow requires manual review`
    );
    continue;
  }

  node.parameters.workflowId = {
    __rl: true,
    mode: 'list',
    value: placeholder,
    cachedResultName: target
  };

  sanitizedWorkflows++;
}

let removedErrorWorkflow = 0;

if (workflow.settings?.errorWorkflow) {
  delete workflow.settings.errorWorkflow;
  removedErrorWorkflow++;
}

console.log(
  `${file}: ${sanitizedWorkflows} subworkflow references sanitized`
);

console.log(
  `${file}: ${removedErrorWorkflow} error workflow references removed`
);

const metadataFields = [
  'id',
  'versionId',
  'activeVersionId',
  'createdAt',
  'updatedAt',
  'meta',
  'shared',
  'versionCounter',
  'triggerCount'
];

let removedMetadata = 0;

for (const field of metadataFields) {
  if (Object.hasOwn(workflow, field)) {
    delete workflow[field];
    removedMetadata++;
  }
}

workflow.active = false;
workflow.tags = [];

console.log(
  `${file}: ${removedMetadata} metadata fields removed`
);


const manualTestNodes = {
  'invoice-automation.json': 'Edit Fields',
  'pdf-processing.json': 'Manual File Input'
};

let sanitizedTestIds = 0;

for (const node of workflow.nodes) {
  if (node.name !== manualTestNodes[file]) {
    continue;
  }

  const assignments =
    node.parameters?.assignments?.assignments || [];

  for (const assignment of assignments) {
    if (
      assignment.name === 'drive_file_id' &&
      typeof assignment.value === 'string' &&
      !assignment.value.includes('{{') &&
      !assignment.value.startsWith('=')
    ) {
      assignment.value = 'YOUR_TEST_DRIVE_FILE_ID';
      sanitizedTestIds++;
    }
  }
}

console.log(
  `${file}: ${sanitizedTestIds} manual test file IDs sanitized`
);

  workflow.pinData = {};

  if (workflow.meta) {
    delete workflow.meta.instanceId;
  }

  fs.writeFileSync(
    filePath,
    JSON.stringify(workflow, null, 2) + '\n'
  );

  console.log(
    `${file}: ${removedCredentials} credential references removed`
  );
}

console.log('Initial sanitization completed.');