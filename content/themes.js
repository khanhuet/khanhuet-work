// Holiday themes. Each turns on by itself from 2 days before the day until the
// end of the day (e.g. a holiday on the 15th runs on the 13th, 14th and 15th).
// Lunar dates (Tết, Mid-Autumn) are listed per year: add new years here.

export const THEMES = {
  xmas: { name: 'Christmas', emoji: '🎄', hello: 'Merry Christmas!', fx: 'snow' },
  newyear: { name: 'New Year', emoji: '🎆', hello: 'Happy New Year!', fx: 'fireworks' },
  tet: { name: 'Tết (Lunar New Year)', emoji: '🧧', hello: 'Chúc mừng năm mới!', fx: 'tet' },
  valentine: { name: "Valentine's Day", emoji: '💘', hello: "Happy Valentine's Day!", fx: 'hearts' },
  dogeday: { name: 'Doge Day (4/20)', emoji: '🐕', hello: 'Happy Doge Day! Much wow.', fx: 'coins' },
  midautumn: { name: 'Mid-Autumn (Trung Thu)', emoji: '🏮', hello: 'Happy Mid-Autumn Festival!', fx: 'lanterns' },
  halloween: { name: 'Halloween', emoji: '🎃', hello: 'Happy Halloween!', fx: 'bats' },
  thanksgiving: { name: 'Thanksgiving', emoji: '🍂', hello: 'Happy Thanksgiving!', fx: 'leaves' },
}

// Lunar New Year day 1 (mùng 1). Tết runs 2 days before until mùng 3.
const TET = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11' }
// Mid-Autumn (15/8 lunar)
const MID = { 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19' }

const iso = (d) => d.toISOString().slice(0, 10)
const day = (y, md) => new Date(`${y}-${md}T00:00:00Z`)
const add = (d, n) => new Date(d.getTime() + n * 864e5)
const range = (d, before = 2, after = 0) => [iso(add(d, -before)), iso(add(d, after))]

function thanksgiving(y) {
  const d = new Date(Date.UTC(y, 10, 1))
  const first = (4 - d.getUTCDay() + 7) % 7 // first Thursday
  return new Date(Date.UTC(y, 10, 1 + first + 21))
}

// Which theme is on for a date like '2026-12-24'? Returns a key or null.
export function themeFor(today) {
  const y = +today.slice(0, 4)
  const list = []
  for (const yy of [y - 1, y, y + 1]) {
    list.push(['xmas', range(day(yy, '12-25'))])
    list.push(['newyear', range(day(yy, '01-01'))])
    list.push(['valentine', range(day(yy, '02-14'))])
    list.push(['dogeday', range(day(yy, '04-20'))])
    list.push(['halloween', range(day(yy, '10-31'))])
    list.push(['thanksgiving', range(thanksgiving(yy))])
    if (TET[yy]) list.push(['tet', range(day(yy, TET[yy]), 2, 2)])
    if (MID[yy]) list.push(['midautumn', range(day(yy, MID[yy]))])
  }
  const hit = list.find(([, [a, b]]) => today >= a && today <= b)
  return hit ? hit[0] : null
}
