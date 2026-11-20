exports.up = (knex) =>
  knex.schema.createTable('teams', (t) => {
    t.increments('id');
    t.string('name').notNullable();
    t.integer('created_by').references('id').inTable('users').onDelete('SET NULL');
    t.timestamps(true, true);
  });

exports.down = (knex) => knex.schema.dropTable('teams');
