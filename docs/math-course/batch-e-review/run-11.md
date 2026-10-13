# Batch E / run 11

- Құрама денелердің аудан-көлем моделі (`math@2026/skill/composite_solids`)
- Кеңістіктегі вектор координаталары (`math@2026/skill/vector_3d_coordinates`)

20 units; all needs_review. Automatic checks are not founder approval.

## cf_math_e_composite_solids_01_v1

learn / concept / easy · version 1 / revision 2

Құрама денеде жанасуды ажырат

Қиылыспайтын ішкі бөліктердің көлемдері қосылады, қуыс көлемі алынады. Сыртқы бетте жанасқан жақтар саналмайды. Әр бөліктің өлшемі мен түйісу шарты нақты болуы керек.

Visual: {"kind":"geometry","diagram":{"version":1,"title":"Геометриялық модель","description":"Құрама дене бөлігі ретінде тік блокты қарастыр; ішкі жанасу беті сыртқы бет емес. Аксонометриялық сызба: ұзындық пен бұрышты суреттен өлшеме.","type":"solid","kind":"rectangular_prism","dimensions":[4,3,2]}}

Digest: 591615cca84305234463e043b0065ddeac950a1c8827b62cd4cb6eaed404bd00

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_02_v1

learn / worked_example / medium · version 1 / revision 2

Екі текшенің жанасуы

Қыры 2 екі текше толық бір жақтарымен жапсырылды. Көлем 8+8=16, сыртқы бет 24+24−2·4=40. Ортақ жақ көлемді кемітпейді, бірақ сыртқы беттен кетеді.

Visual: {"kind":"geometry","diagram":{"version":1,"title":"Геометриялық модель","description":"Жапсырылған екі 2×2×2 текше 4×2×2 блок береді. Аксонометриялық сызба: ұзындық пен бұрышты суреттен өлшеме.","type":"solid","kind":"rectangular_prism","dimensions":[4,2,2]}}

Digest: 063ee81bafdc33c1598fb112aa3fff2762842fd4703e6f01eeb57e410f104584

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_03_v1

apply / solve / easy · version 1 / revision 2

Екі блок көлемі

2×3×4 және 2×3×5 блоктар ішкі көлемдері қиылыспай біріктірілді. Жалпы көлем қандай?

c. 24
d. 120
a. 54
b. 30

Answer: a

Көлемдерді қос; контакт беті нөл көлемді.

Тексеру өрнегі: 2*3*4+2*3*5

Visual: null

Digest: 6eac9297b9231b5e6e9a555b4dfc12a41f4b9883efcfccba015da220630e28cd

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_04_v1

apply / error_diagnosis / medium · version 1 / revision 1

Беттерді жай қосу қатесі

Қыры 2 екі куб толық бір жақпен жапсырылды. Дұрыс сыртқы бет қандай?

d. 32
a. 40
b. 48
c. 44

Answer: a

Ішкі жанасқан екі жақтың ауданы алынады.

Тексеру өрнегі: 2*6*2^2-2*2^2

Visual: null

Digest: 77efe24a180bbea39ad51efe4fd3e6c23ee48c6e8c6a594712a3cadcec19219c

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_05_v1

apply / variation / medium · version 1 / revision 2

Қуыс блок

6×5×4 блоктан 2×2×4 өтпелі тесік алынды. Қалған көлем қандай?

a. 104
b. 120
c. 116
d. 16

Answer: a

Қуыс 16, толық 120.

Тексеру өрнегі: 6*5*4-2*2*4

Visual: null

Digest: f85c82c5ff90c773a4e71ce74db3cd651833e9fe0950a3ca059c5a10d48c9c9a

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_06_v1

transfer / transfer / medium · version 1 / revision 2

Цилиндр мен конус ыдыс

Радиусы 3 цилиндр биіктігі 4 және оған толық табанымен жалғанған радиусы 3 конус биіктігі 6. Ішкі көлемнің π коэффициенті қандай?

b. 90
c. 36
d. 18
a. 54

Answer: a

Цилиндр 36π, конус 18π; көлемдер қосылады.

Тексеру өрнегі: 3^2*4+3^2*6/3

Visual: null

Digest: 52a7e6d9acccee475fce0c97123f283b6ecb3f9f1aed8a6614d789ef781f6490

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_07_v1

transfer / transfer / hard · version 1 / revision 2

Құрама сыртқы бет

r=3, h=4 цилиндрге l=5 конус толық табанымен жалғанды. Төменгі бір табан жабық. Сыртқы бетінің π коэффициенті қандай?

c. 39
d. 24
a. 48
b. 57

Answer: a

Цилиндр бүйірі 24π, конус бүйірі 15π, бір сыртқы табан 9π; ортақ табан саналмайды.

Тексеру өрнегі: 2*3*4+3*5+3^2

Visual: null

Digest: 3c7afdfbeb8d536886dc9d247f16c5b1c55dcd8586f2d0f81e200ca36ec07f89

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_08_v1

recall / recall / easy · version 1 / revision 1

Көлемнің қосылуы

Ішкі бөліктері қиылыспайтын денелер көлемдері 12 және 18. Жалпы көлем қандай?

d. 15
a. 30
b. 6
c. 216

Answer: a

Қиылыспайтын көлемдер қосылады.

Тексеру өрнегі: 12+18

Visual: null

Digest: a1e1b907712729b6fd6d7e81623be175b25eb657c008c77c0a4cd8f7b05908d0

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_09_v1

recall / recall / medium · version 1 / revision 1

Үш блок

Көлемі 8 үш текшенің ішкі бөліктері қиылыспайды. Жалпы көлем қандай?

a. 24
b. 8
c. 64
d. 11

Answer: a

Көлемді жанасу беті азайтпайды.

Тексеру өрнегі: 3*8

Visual: null

Digest: a1e4d0cb640e673884239eb47ab81ca1dc879aebb41af4c45e3249df2eb60444

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_composite_solids_10_v1

challenge / exam_mix / hard · version 1 / revision 2

Қуыс және жабын құнын бөлу

5×5×6 блоктан 3×3×6 өтпелі тесік ойылды. Материалдың әр куб бірлігі 20 ₸ болса, қалған материал құны қандай?

b. 3000
c. 1080
d. 960
a. 1920

Answer: a

Толық 150, қуыс 54, қалдық 96; құны 96·20=1920.

Тексеру өрнегі: (5*5*6-3*3*6)*20

Visual: null

Digest: 23a4d143b1f68c8c0922c3d5f1664ef046068658256b20659585a3beb895e59c

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_01_v1

learn / concept / easy · version 1 / revision 2

Үш координатаны ажырат

Кеңістікте нүкте мен вектор үш координатамен беріледі. AB векторының әр координатасы B−A айырмасынан табылады. Нүктенің координатасын вектор координатасымен шатастырма.

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"OA=(2;3;4): үш осьтің реті x, y, z.","from":[0,0,0],"to":[2,3,4],"label":"a=(2;3;4)"}}

Digest: 315f04b00555735c011a691f88757e2ac6a76cc696697784f495165857e23da0

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_02_v1

learn / worked_example / medium · version 1 / revision 2

Екі нүктеден вектор

A(1;−2;3), B(4;2;1). AB=(4−1;2−(−2);1−3)=(3;4;−2). BA кері бағытта болады.

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"AB=(3;4;−2); соңғы координата теріс.","from":[0,0,0],"to":[3,4,-2],"label":"a=(3;4;-2)"}}

Digest: 9b6044136dfe3ab6e76dfd2ad753638ab0c28d57e409ba07078bf5b84d02fe99

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_03_v1

apply / solve / easy · version 1 / revision 3

AB соңғы координатасы

A(2;1;−3), B(5;4;2). AB векторының z координатасы қандай?

d. -5
a. 5
b. -1
c. 2

Answer: a

Соңғы координата Bz−Az=2−(−3).

Тексеру өрнегі: 2-(-3)

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Берілген A және B","description":"A(2;1;−3), B(5;4;2); AB координаталары есептеліп көрсетілмейді.","from":[2,1,-3],"to":[5,4,2],"label":"AB"}}

Digest: c292ff618472a632e8cb89111a7c9761e46a3dcde1a55cf069e98e8b69fea3ad

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_04_v1

apply / error_diagnosis / medium · version 1 / revision 2

Бағытты ауыстыру қатесі

A(1;3;2), B(4;−1;5). Оқушы AB=(−3;4;−3) деді. Дұрыс x координатасы қандай?

a. 3
b. -3
c. 4
d. 5

Answer: a

Оқушы BA тапқан; AB үшін B−A алынады.

Тексеру өрнегі: 4-1

Visual: null

Digest: 2d4b4b1fc26207aaffd7e96a8dc8979289d73d1721c33aea167cd4c8c3844aab

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_05_v1

apply / variation / medium · version 1 / revision 2

Жоғалған координата

AB=(2;−3;5), A(1;4;−2). B нүктесінің y координатасы қандай?

b. 7
c. -3
d. 4
a. 1

Answer: a

B=A+AB; y=4−3=1.

Тексеру өрнегі: 4-3

Visual: null

Digest: 7813916ba1e6a93e52af2cda8d30f1a11d3561f96cac693b09a46a5f7c65edee

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_06_v1

transfer / transfer / medium · version 1 / revision 1

Дрон орын ауыстыруы

Дрон P(−2;3;4)-тен Q(3;−1;10)-ға ұшты. Орын ауыстырудың x координатасы қандай?

c. 3
d. -5
a. 5
b. 1

Answer: a

Қозғалыс Q−P арқылы беріледі.

Тексеру өрнегі: 3-(-2)

Visual: null

Digest: 94bba2ddb9dbaff8d64a2c9bb85f742619c0a258353fe00bed1cee219de9bf02

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_07_v1

transfer / transfer / hard · version 1 / revision 2

Орта нүктеден ұшты табу

M(2;1;−1) — AB ортасы, A(−1;4;3). B нүктесінің z координатасы қандай?

d. 5
a. -5
b. 1
c. -2

Answer: a

B=2M−A; Bz=−2−3=−5.

Тексеру өрнегі: 2*(-1)-3

Visual: null

Digest: 86e4be4ddc4f79c82743b52f8984c7d31776fd8657c870389e3683954794e6f0

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_08_v1

recall / recall / easy · version 1 / revision 1

Кері вектор

AB векторының y координатасы −7. BA векторының y координатасы қандай?

a. 7
b. -7
c. 0
d. 14

Answer: a

Бағыт ауысқанда барлық координата таңбасы ауысады.

Тексеру өрнегі: -(-7)

Visual: null

Digest: edfb6f2f00214f9ae4673ecdf080ac3f951c6c191895614cdba4340e536b4fca

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_09_v1

recall / recall / medium · version 1 / revision 1

z=0 мағынасы

(3;−4;0) векторында z бойындағы орын ауыстыру қандай?

b. 3
c. -4
d. 5
a. 0

Answer: a

Соңғы координата нөл; вектор xy жазықтығына параллель.

Тексеру өрнегі: 0

Visual: null

Digest: e460a3e26f8a109d8cd588e79fe5df26e69fb32389cab52fbdb9c1eed6e83879

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_coordinates_10_v1

challenge / exam_mix / hard · version 1 / revision 2

Екі тізбекті орын ауыстыру

A(1;2;−3), AB=(2;−1;4), BC=(−3;5;−2). C нүктесінің z координатасы қандай?

c. 1
d. 3
a. -1
b. 2

Answer: a

C=A+AB+BC; z=−3+4−2=−1.

Тексеру өрнегі: -3+4-2

Visual: null

Digest: d88ffbb4e42a4482af1dca36eca15d0e3f0d54cef3265416ddea3fac02c49f09

Warnings: Automatic validation does not establish educational quality or language quality
