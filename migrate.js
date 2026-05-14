import pool from './src/db.js';

const sql = `
ALTER TABLE tasks
  ADD COLUMN priority ENUM('URGENT','HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'MEDIUM',
  ADD COLUMN due_date DATE NULL
`;

try {
  await pool.query(sql);
  console.log('✅ Migração concluída: colunas priority e due_date adicionadas.');
} catch (e) {
  if (e.code === 'ER_DUP_FIELDNAME') {
    console.log('✅ Colunas já existem, nada a fazer.');
  } else {
    console.error('❌ Erro na migração:', e.message);
  }
} finally {
  await pool.end();
}
