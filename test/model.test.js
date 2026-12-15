const test = require('node:test');
const assert = require('node:assert/strict');
const { answer, data, names, units } = require('../docs/model');

const questions = ['Suv kerakmi?', 'Havo namligi', 'Harorat', 'pH', 'EC', 'Yorug‘lik', 'Ildiz signali'];
questions.forEach((question, index) => {
  test(question, () => {
    data.forEach((row, scenario) => {
      assert.ok(answer(question, scenario).includes(String(row[index])));
    });
  });
});

test('Hisobot barcha o‘lchovlarni qamrab oladi', () => {
  assert.equal(names.length, 7);
  names.forEach((name, i) => {
    assert.ok(answer('/start').includes(name + ' — ' + data[0][i] + ' ' + units[i]));
  });
});

test('Ssenariyga qarab asosiy xabar o‘zgaradi', () => {
  ['36 %', '24 %', '34 °C', 'chegaralarida'].forEach((value, i) => {
    assert.ok(answer('Nima kerak?', i).includes(value));
  });
});

test('Signal va EC bo‘yicha cheklovlar ko‘rsatiladi', () => {
  assert.match(answer('kumush'), /Kalibrlashsiz/);
  assert.match(answer("O'g'it kerakmi?"), /tahlil/);
});
