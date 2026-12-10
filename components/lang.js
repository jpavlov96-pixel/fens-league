// English for pages marked <html lang="en"> (the lobby, since 2026-12-10, the user's request).
// The shared components keep their Bulgarian text and ask fensEn for the English one
// (window.fensEn.on is true only on an English page), so the other pages stay Bulgarian.
// team() and date() turn Bulgarian team names and match dates (stored ones too) into English.
(function () {
  var on = document.documentElement.lang === 'en';
  var TEAMS = {
    'ЦСКА': 'CSKA', 'ЦСКА 1948': 'CSKA 1948', 'Лудогорец': 'Ludogorets', 'Разград': 'Razgrad',
    'Левски': 'Levski', 'София': 'Sofia', 'Славия': 'Slavia', 'Локомотив': 'Lokomotiv',
    'Пловдив': 'Plovdiv', 'Ботев': 'Botev', 'Враца': 'Vratsa', 'Арда': 'Arda', 'Aрда': 'Arda',
    'Кърджали': 'Kardzhali', 'Черно': 'Cherno', 'Море': 'More', 'море': 'More', 'Варна': 'Varna',
    'Етър': 'Etar', 'Велико': 'Veliko', 'Търново': 'Tarnovo', 'Дунав': 'Dunav', 'Русе': 'Ruse',
    'Септември': 'Septemvri', 'Спартак': 'Spartak', '1948': '1948'
  };
  var DAYS = {
    'Понеделник': 'Monday', 'Вторник': 'Tuesday', 'Сряда': 'Wednesday', 'Четвъртък': 'Thursday',
    'Петък': 'Friday', 'Събота': 'Saturday', 'Неделя': 'Sunday'
  };
  // word by word, so "Лудогорец\nРазград" keeps its line break
  function team(name) {
    if (!on || !name) return name;
    return String(name).replace(/[^\s<>]+/g, function (w) { return TEAMS[w] || w; });
  }
  function date(text) {
    if (!on || !text) return text;
    return String(text).replace(/[А-Яа-я]+/g, function (w) { return DAYS[w] || w; }).replace(/ч\./g, '');
  }
  window.fensEn = { on: on, team: team, date: date, t: function (bg, en) { return on ? en : bg; } };
})();
