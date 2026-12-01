const test = require('node:test');
const assert = require('node:assert');
const U = require('../src/util');

test('aula à tarde: pode cancelar até 12h do dia', () => {
  const aula = { data: '2026-12-10', hora_inicio: '15:00', status: 'confirmada' };
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 11, 59)), true);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 12, 0, 0)), true);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 12, 0, 1)), false);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-09', 20, 0)), true);
});

test('aula de manhã: pode cancelar só até o dia anterior', () => {
  const aula = { data: '2026-12-10', hora_inicio: '09:00', status: 'nao_confirmada' };
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-09', 23, 59)), true);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 0, 1)), false);
  assert.equal(U.podeCancelar(aula, U.instanteBelem('2026-12-10', 7, 0)), false);
});

test('aula às 12h conta como tarde', () => {
  const aula = { data: '2026-12-10', hora_inicio: '12:00', status: 'confirmada' };
  assert.equal(U.prazoCancelamento(aula.data, aula.hora_inicio).periodo, 'tarde');
});

test('aula cancelada ou realizada não pode ser cancelada', () => {
  const ref = U.instanteBelem('2026-01-01');
  assert.equal(U.podeCancelar({ data: '2026-12-10', hora_inicio: '15:00', status: 'cancelada' }, ref), false);
  assert.equal(U.podeCancelar({ data: '2026-12-10', hora_inicio: '15:00', status: 'realizada' }, ref), false);
});

test('CH e valores', () => {
  assert.equal(U.chMinutos('15:00', '16:30'), 90);
  assert.equal(U.fmtCH(90), '1h30');
  assert.equal(U.fmtCH(60), '1h');
  assert.equal(U.valorPorCH(60, 90), 90);
});
