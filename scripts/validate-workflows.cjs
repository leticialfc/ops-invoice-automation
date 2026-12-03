const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');

const files = fs.readdirSync(
  path.join(root, 'backups')
).filter(file => file.endsWith('.json'));

function read(folder, file) {
  return JSON.parse(
    fs.readFileSync(
      path.join(root, folder, file), 'utf8'
    )
  );
}

let passed = 0;

for (const file of files) {
  console.log(`\n--- ${file} ---`);

  try {
    const original = read('backups', file);
    const clean = read('workflows', file);

    assert.equal(original.name, clean.name);

    assert.deepEqual(
      original.nodes.map(node => ({
        id: node.id,
        name: node.name,
        type: node.type,
        typeVersion: node.typeVersion
      })),
      clean.nodes.map(node => ({
        id: node.id,
        name: node.name,
        type: node.type,
        typeVersion: node.typeVersion
      }))
    );

    assert.deepEqual(
      original.connections,
      clean.connections
    );

    assert.ok(
      clean.nodes.every(node => !node.credentials)
    );

    assert.equal(
      Object.keys(clean.pinData || {}).length, 0
    );

    assert.equal(clean.active, false);
    assert.ok(!clean.id);
    assert.ok(!clean.meta);
    assert.ok(!clean.settings?.errorWorkflow);

    assert.ok(
      !JSON.stringify(clean).includes('"cachedResultUrl"')
    );

    console.log('PASS: Workflow structure preserved');
    console.log('PASS: Connections preserved');
    console.log('PASS: Credential references removed');
    console.log('PASS: Pinned data removed');
    console.log('PASS: Metadata removed');
    console.log('PASS: Workflow inactive');

    passed++;

  } catch (error) {
    console.log('FAIL: Validation requires review');
  }
}

console.log(`\nValidation: ${passed}/${files.length} passed`);

if (passed !== files.length) {
  process.exitCode = 1;
}