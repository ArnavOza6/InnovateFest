const knex = require('knex');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = knex({
  client: 'sqlite3',
  connection: { filename: path.join(dataDir, 'innovatefest.db') },
  useNullAsDefault: true,
  pool: { min: 1, max: 1 }, // SQLite single-writer constraint
});

async function initSchema() {
  const exists = await db.schema.hasTable('registrations');
  if (!exists) {
    await db.schema.createTable('registrations', (t) => {
      t.increments('id').primary();
      t.string('full_name', 100).notNullable();
      t.string('email', 254).notNullable().unique();
      t.string('college', 200).notNullable();
      t.integer('year').notNullable();
      t.text('skills').notNullable();        // JSON array as text
      t.text('motivation').notNullable();
      t.string('status', 20).notNullable().defaultTo('pending');
      t.timestamp('created_at').defaultTo(db.fn.now());
    });

    await db.raw(`CREATE INDEX idx_reg_email      ON registrations(email)`);
    await db.raw(`CREATE INDEX idx_reg_college    ON registrations(college)`);
    await db.raw(`CREATE INDEX idx_reg_created_at ON registrations(created_at)`);
    await db.raw(`CREATE INDEX idx_reg_status     ON registrations(status)`);
  }
}

module.exports = { db, initSchema };
