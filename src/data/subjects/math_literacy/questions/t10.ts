import { Bank, num, range } from '../../math/gen';

// 10 Геометриялық денелердің бет аудандарының формулаларын қолдануға берілген есептер.
const b = new Bank('math_literacy_t10', 'math_literacy@2026/topic/10');
const BOXES = [[2, 3, 4], [3, 4, 5], [5, 4, 2], [6, 4, 3], [10, 5, 4], [8, 6, 5], [12, 8, 5], [20, 10, 8], [30, 20, 10], [40, 25, 20]];

// Box: full surface, without lid, lateral
for (const [a, c, h] of BOXES) {
  const full = 2 * (a * c + a * h + c * h), noLid = a * c + 2 * h * (a + c), lat = 2 * h * (a + c);
  b.add(`Өлшемдері ${a}×${c}×${h} дм қорапты түгел қағазбен қаптау керек. Неше дм² қағаз кетеді?`, full, [a * c * h, full / 2, noLid], `S = 2(ab + ah + bh) = 2(${a * c} + ${a * h} + ${c * h}) = ${full} дм².`, 'medium', 'дм²');
  b.add(`Қақпағы жоқ аквариумның табаны ${a}×${c} дм, биіктігі ${h} дм. Оған неше дм² шыны кеткен?`, noLid, [full, lat, a * c * h], `Табан ${a * c} + бүйір 2·${h}·(${a} + ${c}) = ${noLid} дм².`, 'hard', 'дм²');
  b.add(`Бөлменің ұзындығы ${a} м, ені ${c} м, биіктігі ${h} м. Төрт қабырғасының ауданы қанша (есік-терезені ескермегенде)?`, lat, [full, noLid, a * c * h], `S_бүйір = 2·${h}·(${a} + ${c}) = ${lat} м².`, 'medium', 'м²');
}
// More boxes
for (const a of range(3, 12)) for (const c of range(2, a - 1)) for (const h of [2, 5, 7]) {
  const full = 2 * (a * c + a * h + c * h), noLid = a * c + 2 * h * (a + c);
  b.add(`Қақпағы жоқ қораптың табаны ${a}×${c} см, биіктігі ${h} см. Оны жасауға неше см² картон керек?`, noLid, [full, 2 * h * (a + c), a * c * h], `Табан ${a * c} + бүйір 2·${h}·(${a} + ${c}) = ${noLid} см².`, 'medium', 'см²');
  b.add(`Өлшемдері ${a}×${c}×${h} см тікбұрышты параллелепипедтің толық бетінің ауданы қанша?`, full, [noLid, a * c * h, full / 2], `S = 2(${a * c} + ${a * h} + ${c * h}) = ${full} см².`, 'easy', 'см²');
}
// Paint needed
for (const a of range(2, 8)) for (const cov of [4, 5, 8, 10]) {
  const S = 6 * a * a;
  const cans = Math.ceil(S / cov);
  b.add(`Қыры ${a} м кубты сыртынан бояу керек. 1 л бояу ${cov} м²-ге жетеді. Кемінде неше литр бояу керек (бүтін литрмен)?`, cans, [Math.ceil((a * a * a) / cov), cans + 1 === Math.ceil((4 * a * a) / cov) ? cans + 2 : Math.ceil((4 * a * a) / cov), Math.floor(S / cov) === cans ? cans - 1 : Math.floor(S / cov)].filter((x) => x > 0 && x !== cans), `Беті 6·${a * a} = ${S} м²; ${S} : ${cov} = ${num(Math.round((S / cov) * 100) / 100)}, жоғары дөңгелектеп ${cans} л.`, 'hard', 'л');
}
// Cube surface ↔ edge
for (const a of range(1, 15)) {
  b.add(`Кубтың толық бетінің ауданы ${6 * a * a} см². Қырын табыңыз.`, a, [a * a, 6 * a, Math.round(Math.sqrt(6 * a * a))].filter((x) => x !== a), `6a² = ${6 * a * a}, a² = ${a * a}, a = ${a} см.`, 'medium', 'см');
}
// Cylinder (π ≈ 3,14)
for (const R of [1, 2, 3, 5, 10]) for (const h of [2, 4, 5, 10]) {
  const lat = Math.round(2 * 3.14 * R * h * 100) / 100, full = Math.round(2 * 3.14 * R * (R + h) * 100) / 100;
  b.add(`Цилиндр пішінді құбырдың радиусы ${R} дм, ұзындығы ${h} дм. Сыртын бояу үшін бүйір бетінің ауданы қанша (π ≈ 3,14)?`, lat, [full, Math.round(3.14 * R * h * 100) / 100, Math.round(3.14 * R * R * h * 100) / 100], `S = 2πRh ≈ 2·3,14·${R}·${h} = ${num(lat)} дм².`, 'medium', 'дм²');
  b.add(`Қақпағы бар цилиндр пішінді бактың радиусы ${R} дм, биіктігі ${h} дм. Толық бетінің ауданы қанша (π ≈ 3,14)?`, full, [lat, Math.round(2 * 3.14 * R * (R + h) * 50) / 100, Math.round(3.14 * R * (R + 2 * h) * 100) / 100], `S = 2πR(R + h) ≈ 2·3,14·${R}·${R + h} = ${num(full)} дм².`, 'hard', 'дм²');
}
// Sphere and cone (in π)
for (const R of range(1, 10)) {
  b.add(`Радиусы ${R} см доптың бетінің ауданы неше см² (жауапты π арқылы)?`, `${4 * R * R}π`, [`${R * R}π`, `${2 * R * R}π`, `${4 * R}π`], `S = 4πR² = ${4 * R * R}π см².`, 'easy');
}
for (const [R, h, l] of [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]) {
  b.add(`Конус пішінді шатырдың табан радиусы ${R} м, биіктігі ${h} м. Шатыр матасының (бүйір бетінің) ауданы неше м² (π арқылы)?`, `${R * l}π`, [`${R * h}π`, `${R * (R + l)}π`, `${2 * R * l}π`], `Жасаушы l = √(${R}² + ${h}²) = ${l} м; S = πRl = ${R * l}π м².`, 'hard');
}
// Comparing surfaces: cubes glued together
for (const a of range(1, 8)) for (const k of [2, 3, 4]) {
  const S = 2 * (a * a + 2 * k * a * a);
  b.add(`Қыры ${a} см ${k} кубты қатарынан желімдеп, параллелепипед жасады. Оның толық бетінің ауданы қанша?`, S, [6 * a * a * k, S + 2 * a * a, 4 * k * a * a], `Өлшемдері ${a}×${a}×${k * a}: S = 2(${a * a} + ${k * a * a} + ${k * a * a}) = ${S} см². (${k} бөлек кубтың бетінен ${2 * (k - 1)} жақ азаяды.)`, 'hard', 'см²');
}
// Gift wrapping with overlap
for (const [a, c, h] of BOXES.slice(0, 6)) for (const extra of [10, 20]) {
  const full = 2 * (a * c + a * h + c * h);
  const need = Math.round(full * (1 + extra / 100) * 100) / 100;
  b.add(`Өлшемдері ${a}×${c}×${h} дм сыйлық қорабын орауға оның бетінен ${extra}% артық қағаз керек. Неше дм² қағаз керек?`, need, [full, full + extra, Math.round(full * (extra / 100) * 100) / 100], `Беті ${full} дм²; ${full}·${num(1 + extra / 100)} = ${num(need)} дм².`, 'medium', 'дм²');
}

export const questions = b.out;
