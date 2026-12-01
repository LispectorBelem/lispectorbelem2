// Simula o binding do Cloudflare D1 (prepare/bind/all/first/run/batch) usando SQLite em memória,
// para rodar os testes pelo mesmo caminho de código usado na Cloudflare.
// Uso: npm run test:d1
const Database = require('better-sqlite3');
const { usarD1 } = require('../src/db');
const sq = new Database(':memory:');
sq.pragma('foreign_keys = ON');

class Stmt {
  constructor(sql, args = []) { this.sql = sql; this.args = args; }
  bind(...args) { return new Stmt(this.sql, args); }
  exec() {
    const st = sq.prepare(this.sql);
    if (st.reader) return { results: st.all(...this.args), meta: {}, success: true };
    const r = st.run(...this.args);
    return { results: [], meta: { last_row_id: Number(r.lastInsertRowid), changes: r.changes }, success: true };
  }
  async all() { return this.exec(); }
  async run() { return this.exec(); }
  async first() { const r = this.exec().results; return r.length ? r[0] : null; }
}
usarD1({
  prepare: sql => new Stmt(sql),
  batch: async stmts => sq.transaction(() => stmts.map(s => s.exec()))(),
});
