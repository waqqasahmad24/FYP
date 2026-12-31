const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const request = require('supertest');
const { newDb } = require('pg-mem');

const db = require('../src/config/db');
const env = require('../src/config/env');
const { createApp } = require('../src/app');

function createPgMemPool() {
  const mem = newDb({ autoCreateForeignKeyIndices: true });

  // Register gen_random_uuid() used in database/schema.sql
  mem.public.registerFunction({
    name: 'gen_random_uuid',
    returns: mem.public.getType('uuid'),
    impure: true,
    implementation: () => crypto.randomUUID()
  });

  // Load actual database/schema.sql (strip CREATE EXTENSION for pg-mem)
  const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
  const rawSql = fs
    .readFileSync(schemaPath, 'utf8')
    .replace(/CREATE EXTENSION IF NOT EXISTS pgcrypto;/gi, '');

  mem.public.none(rawSql);

  const { Pool } = mem.adapters.createPg();
  return new Pool();
}

function startMockFastApiServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.url === '/health' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));
        return;
      }
      if (req.url === '/predict' && req.method === 'POST') {
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          const parsed = JSON.parse(body || '{}');
          const msg = String(parsed.message || '').toLowerCase();

          res.writeHead(200, { 'Content-Type': 'application/json' });
          if (msg.includes('increase') && msg.includes('master bedroom')) {
            res.end(
              JSON.stringify({
                intent: 'RESIZE_ROOM',
                roomId: 'bedroom_1',
                parameters: { widthChange: 1, lengthChange: 0 },
                requiresConfirmation: true,
                explanation: 'Proposed increasing Master Bedroom width by +1 ft.',
                modelInfo: { mode: 'development_adapter', trainedModelLoaded: false }
              })
            );
            return;
          }
          res.end(
            JSON.stringify({
              rejected: true,
              explanation: 'Instruction outside NakshaAI domain.'
            })
          );
        });
        return;
      }
      res.writeHead(404);
      res.end();
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

describe('NakshaAI Complete 15-Step Backend Workflow', () => {
  let app;
  let mockAi;
  let originalAiUrl;

  let projectId;
  let requirementsPayload;
  let generatedPlans = [];
  let selectedPlanId;
  let originalMasterWidth;
  let revisionId;

  before(async () => {
    env.nodeEnv = 'test';
    const testPool = createPgMemPool();
    db.setPool(testPool);

    mockAi = await startMockFastApiServer();
    originalAiUrl = env.aiServiceUrl;
    env.aiServiceUrl = mockAi.url;

    app = createApp();
  });

  after(() => {
    env.aiServiceUrl = originalAiUrl;
    if (mockAi?.server) mockAi.server.close();
  });

  it('HEALTH: GET /api/health returns connected PostgreSQL and AI service', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.dependencies.postgresql, 'connected');
    assert.equal(res.body.dependencies.aiService, 'connected');
  });

  it('TEST 1 & 2: Submit customer requirements and save them in PostgreSQL', async () => {
    requirementsPayload = {
      projectName: 'Hayatabad 5 Marla Family House',
      locationScheme: 'Hayatabad Phase 6, Peshawar',
      plotWidth: 25,
      plotLength: 45,
      plotSize: 5,
      plotUnit: 'marla',
      marlaSqft: 272,
      bedrooms: 2,
      bathrooms: 2,
      kitchen: true,
      livingRoom: true,
      drawingRoom: true,
      diningRoom: true,
      storeRoom: false,
      wantsGallery: true,
      wantsGarden: false,
      parking: 'car_porch',
      setbacks: { front: 0, rear: 4, left: 0, right: 3 },
      desiredRoomDimensions: { masterBedroom: { width: 11, length: 12 } },
      otherPreferences: { kitchenType: 'open', drawingStyle: 'separate' }
    };

    const res = await request(app).post('/api/requirements').send(requirementsPayload);
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.project.id);
    assert.ok(res.body.data.requirements.id);
    projectId = res.body.data.project.id;
  });

  it('TEST 3: Retrieve exact saved requirements from PostgreSQL & update without losing fields', async () => {
    const res = await request(app).get(`/api/requirements/${projectId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.plotWidth, 25);
    assert.equal(res.body.data.plotLength, 45);
    assert.equal(res.body.data.bedrooms, 2);
    assert.equal(res.body.data.diningRoom, true);
    assert.equal(res.body.data.otherPreferences.kitchenType, 'open');

    // Update only storeRoom and verify unrelated fields remain intact
    const upd = await request(app)
      .put(`/api/requirements/${projectId}`)
      .send({ storeRoom: true });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.data.storeRoom, true);
    assert.equal(upd.body.data.bedrooms, 2);
    assert.equal(upd.body.data.otherPreferences.kitchenType, 'open');
  });

  it('TEST 4 & 5: Generate 10 floor-plan candidates and verify they are saved', async () => {
    const res = await request(app)
      .post(`/api/plans/projects/${projectId}/generate`)
      .send({ count: 10 });
    assert.equal(res.status, 201);
    assert.equal(res.body.count, 10);
    assert.equal(res.body.data.length, 10);
    generatedPlans = res.body.data;

    // Verify variable dimensions across candidates (not identical clones)
    const uniqueWidths = new Set(
      generatedPlans.map((p) => {
        const master = p.floorPlanData.rooms.find((r) => r.id === 'bedroom_1');
        return master ? master.width : null;
      })
    );
    assert.ok(uniqueWidths.size > 1, 'Expected varied master bedroom widths across candidates');
  });

  it('TEST 6: Retrieve all generated plans with pagination', async () => {
    const res = await request(app).get(`/api/plans/projects/${projectId}?page=1&limit=10`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 10);
    assert.equal(res.body.pagination.total, 10);
    selectedPlanId = res.body.data[0].id;
  });

  it('TEST 7: Retrieve one individual plan by plan ID', async () => {
    const res = await request(app).get(`/api/plans/${selectedPlanId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.id, selectedPlanId);
    const master = res.body.data.floorPlanData.rooms.find((r) => r.id === 'bedroom_1');
    assert.ok(master);
    originalMasterWidth = master.width;
  });

  it('TEST 8: Validate plan geometry and receive structured validation report', async () => {
    const res = await request(app).post(`/api/plans/${selectedPlanId}/validate`);
    assert.equal(res.status, 200);
    assert.ok(['feasible', 'needs_improvement', 'infeasible'].includes(res.body.data.feasibilityStatus));
    assert.ok(res.body.data.validationReport.metrics);
    assert.ok(res.body.data.validationReport.checks);
  });

  it('TEST 9: Send architectural instruction to AI service via Node.js backend', async () => {
    const res = await request(app)
      .post('/api/agent/message')
      .send({
        planId: selectedPlanId,
        message: 'Increase the master bedroom size by 1 foot'
      });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.action.intent, 'RESIZE_ROOM');
    assert.equal(res.body.data.action.roomId, 'bedroom_1');
    assert.equal(res.body.data.action.requiresConfirmation, true);
  });

  it('TEST 10: Preview a proposed modification without persisting it', async () => {
    const res = await request(app)
      .post(`/api/agent/plans/${selectedPlanId}/preview`)
      .send({
        action: {
          intent: 'RESIZE_ROOM',
          roomId: 'bedroom_1',
          parameters: { widthChange: -1, lengthChange: 0 },
          requiresConfirmation: true
        }
      });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.requiresConfirmation, true);
    const previewMaster = res.body.data.proposedFloorPlanData.rooms.find((r) => r.id === 'bedroom_1');
    assert.equal(previewMaster.width, Number((originalMasterWidth - 1).toFixed(2)));
  });

  it('TEST 11: Apply a valid modification (add store room / shrink bedroom slightly) after confirmation', async () => {
    const res = await request(app)
      .post(`/api/agent/plans/${selectedPlanId}/modify`)
      .send({
        confirmed: true,
        action: {
          intent: 'RESIZE_ROOM',
          roomId: 'bedroom_1',
          parameters: { widthChange: -0.5, lengthChange: 0 },
          requiresConfirmation: true
        }
      });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.plan.currentVersion, 2);
    assert.ok(res.body.data.revision.id);
    revisionId = res.body.data.revision.id;
  });

  it('TEST 12: Reject an invalid modification (pushing room out of bounds / overlap)', async () => {
    const res = await request(app)
      .post(`/api/agent/plans/${selectedPlanId}/modify`)
      .send({
        confirmed: true,
        action: {
          intent: 'RESIZE_ROOM',
          roomId: 'bedroom_1',
          parameters: { widthChange: 20, lengthChange: 0 },
          requiresConfirmation: true
        }
      });
    assert.equal(res.status, 422);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.details.validationReport.status, 'infeasible');
  });

  it('TEST 13 & 14: Verify previous version is preserved and retrieve revision history', async () => {
    const listRes = await request(app).get(`/api/plans/${selectedPlanId}/revisions`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].versionNumber, 1);

    const singleRes = await request(app).get(`/api/plans/${selectedPlanId}/revisions/${revisionId}`);
    assert.equal(singleRes.status, 200);
    const prevMaster = singleRes.body.data.previousFloorPlanData.rooms.find((r) => r.id === 'bedroom_1');
    assert.equal(prevMaster.width, originalMasterWidth);
  });

  it('TEST 15: Verify retrieved plan JSON contains all Three.js & React required fields', async () => {
    const res = await request(app).get(`/api/plans/${selectedPlanId}`);
    assert.equal(res.status, 200);
    const fp = res.body.data.floorPlanData;
    assert.ok(fp.plot.width > 0);
    assert.ok(fp.plot.length > 0);
    assert.ok(typeof fp.wallThickness === 'number');
    assert.ok(typeof fp.floorHeight === 'number');
    assert.ok(Array.isArray(fp.rooms) && fp.rooms.length > 0);

    for (const room of fp.rooms) {
      for (const field of ['id', 'name', 'type', 'x', 'y', 'width', 'length', 'height', 'rotation', 'doors', 'windows']) {
        assert.ok(field in room, `Missing required Three.js room field: ${field}`);
      }
    }
  });

  it('FEEDBACK: Submit and retrieve feedback for a plan', async () => {
    const postRes = await request(app).post('/api/feedback').send({
      projectId,
      planId: selectedPlanId,
      rating: 5,
      comment: 'Great layout with proper ventilation gallery.',
      category: 'layout'
    });
    assert.equal(postRes.status, 201);

    const getRes = await request(app).get(`/api/feedback/${selectedPlanId}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.data.length, 1);
    assert.equal(getRes.body.data[0].rating, 5);
  });

  it('ERROR HANDLING: Missing records return 404', async () => {
    const missingId = crypto.randomUUID();
    const res = await request(app).get(`/api/plans/${missingId}`);
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });
});
