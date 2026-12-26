# Batch E / run 13

- Кеңістіктегі скаляр көбейтінді (`math@2026/skill/vector_3d_scalar_product`)
- Векторлар арасындағы бұрыш (`math@2026/skill/vector_3d_angle`)

20 units; all needs_review. Automatic checks are not founder approval.

## cf_math_e_vector_3d_scalar_product_01_v1

learn / concept / easy · version 1 / revision 1

Скаляр көбейтінді

a·b=x₁x₂+y₁y₂+z₁z₂. Нәтиже сан болады. Нөлдік емес векторларда a·b=0 перпендикулярлықты дәлелдейді.

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"Барлық үш жұп координатаны ескер.","from":[0,0,0],"to":[1,2,3],"label":"a=(1;2;3)","secondTo":[2,-1,1],"secondLabel":"b=(2;-1;1)"}}

Digest: 50bb70c70c0f0e765ffe3d7fb3d2f51e3699787760912d34f694ac18be40c398

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_02_v1

learn / worked_example / medium · version 1 / revision 2

Үш жұп көбейтінді

a=(1;2;3), b=(2;−1;4). a·b=2−2+12=12. Нәтиже (2;−2;12) векторы емес, олардың қосындысы.

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"a, b берілген; скаляр көбейтіндінің нәтижесі көрсетілмейді.","from":[0,0,0],"to":[1,2,3],"label":"a=(1;2;3)","secondTo":[2,-1,4],"secondLabel":"b=(2;-1;4)"}}

Digest: 58cc3eb220ab6f0916295d5e6566dbaaa8d266ab88d029e33a94516e66af4275

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_03_v1

apply / solve / easy · version 1 / revision 2

Көбейтіндіні есепте

a=(2;1;−3), b=(4;−2;1). a·b қандай?

c. -3
d. 8
a. 3
b. 13

Answer: a

8−2−3=3; таңбаларды сақта.

Тексеру өрнегі: 2*4+1*(-2)+(-3)*1

Visual: null

Digest: fd452d20fd33690e073a117b2a72e03a63bf236e2919e2bb8371e797847117bd

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_04_v1

apply / error_diagnosis / medium · version 1 / revision 2

Жұптарды қосу қатесі

a=(1;2;3), b=(3;2;1). Оқушы a·b=12 деді. Дұрыс нәтиже қандай?

d. 6
a. 10
b. 12
c. 14

Answer: a

Координаталар қосылмайды; сәйкес жұптар көбейтіліп қосылады.

Тексеру өрнегі: 1*3+2*2+3*1

Visual: null

Digest: 9e0770e0e05fc7712283e6e9bedf9f0355bbd2c06537c49d733f8e7b093aa73a

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_05_v1

apply / variation / medium · version 1 / revision 2

Перпендикулярлық параметрі

a=(1;2;3), b=(k;−1;1). a⊥b үшін k қандай?

a. -1
b. 1
c. 5
d. -5

Answer: a

k−2+3=0, сондықтан k=−1.

Тексеру өрнегі: 2-3

Visual: null

Digest: f2956b3a2b9676100bf0a334169e8805598f95ddf4724f46351e96e6853c36e0

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_06_v1

transfer / transfer / medium · version 1 / revision 1

Өзіне көбейту

a=(2;−1;2). a·a қандай?

b. 3
c. 5
d. 0
a. 9

Answer: a

Өзіне скаляр көбейтінді ұзындықтың квадраты.

Тексеру өрнегі: 2^2+(-1)^2+2^2

Visual: null

Digest: c0c0054098346186cbf86c5dcd6f6644a14d17cc3f4ada7d438ab17e4fa4c6b6

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_07_v1

transfer / transfer / hard · version 1 / revision 2

Комбинацияның көбейтіндісі

a·a=9, a·b=2. a·(2a−3b) қандай?

c. 6
d. 18
a. 12
b. 24

Answer: a

Дистрибутивтік қасиет:2|a|²−3(a·b).

Тексеру өрнегі: 2*9-3*2

Visual: null

Digest: 87b8afdb7c1111dccf33428aa1d5e73baf9f3d91a131914a0c9032eab6cd436b

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_08_v1

recall / recall / easy · version 1 / revision 2

Үшінші жұп

a=(0;0;4), b=(0;0;−2). a·b қандай?

d. 0
a. -8
b. 8
c. 2

Answer: a

Екі нөл жұптан кейін үшінші жұп −8 береді.

Тексеру өрнегі: 4*(-2)

Visual: null

Digest: 75092d80c0ad4f96922ed0625801bd86cf19ec34775f2521defaa5fd0c71a59f

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_09_v1

recall / recall / medium · version 1 / revision 2

Нөл көбейтінді

Нөлдік емес a, b үшін a·b=0. Олардың арасындағы бұрыш неше градус?

a. 90
b. 0
c. 45
d. 180

Answer: a

cosφ=0, демек φ=90°.

Тексеру өрнегі: 90

Visual: null

Digest: 6d82c76877d5a13e1bdf589f829e0dff47498621921f93fe862aba172efd959d

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_scalar_product_10_v1

challenge / exam_mix / hard · version 1 / revision 2

Жылжыту бойынша параметр

a=(1;2;−1), b=(2; t;3). a·(a+b)=11 болса, t қандай?

b. 2
c. 4
d. -3
a. 3

Answer: a

|a|²=6, a·b=2t−1;6+2t−1=11, сондықтан t=3.

Тексеру өрнегі: (11-(1^2+2^2+(-1)^2)-(1*2+(-1)*3))/2

Visual: null

Digest: aeb2469ead34dbba9cad526781431312a6734e167af3b8721477ef372c092ee2

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_01_v1

learn / concept / easy · version 1 / revision 2

Бұрышты скаляр көбейтіндіден тап

Нөлдік емес a, b үшін cosφ=(a·b)/(|a||b|). Алдымен скаляр көбейтіндіні, содан кейін екі ұзындықты тап. Нөлдік вектормен бұрыш анықталмайды.

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"Проекциядағы көрінген бұрыш кеңістіктегі бұрыш емес.","from":[0,0,0],"to":[1,0,1],"label":"a=(1;0;1)","secondTo":[0,1,1],"secondLabel":"b=(0;1;1)"}}

Digest: f298a238feabe39ec8d8381742abd473f2ad0fd83bec1e1666014daf0497b836

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_02_v1

learn / worked_example / medium · version 1 / revision 2

Косинус арқылы бұрыш

a=(1;0;1), b=(0;1;1). a·b=1,|a|=|b|=√2. cosφ=1/2, демек φ=60°.

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"Берілген векторлар; кеңістіктегі бұрыш формуладан табылады.","from":[0,0,0],"to":[1,0,1],"label":"a=(1;0;1)","secondTo":[0,1,1],"secondLabel":"b=(0;1;1)"}}

Digest: a2799f7fa40e59a42a2808cc14ee6485d0ecec439f32d06fa1b1f6101e597d47

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_03_v1

apply / solve / easy · version 1 / revision 2

Осьтердің бұрышы

a=(1;0;0), b=(0;0;2). Бұрыш неше градус?

d. 180
a. 90
b. 0
c. 60

Answer: a

Көбейтінді нөл, екі вектор нөлдік емес.

Тексеру өрнегі: 90

Visual: null

Digest: c6941049221c6e154f47c58ad735e4d310bb0c9e854b3701126e79a17d154078

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_04_v1

apply / error_diagnosis / medium · version 1 / revision 2

Ұзындықсыз косинус қатесі

a=(2;0;0), b=(1;1;0). Оқушы cosφ=2 деді. Дұрыс cos²φ қандай?

a. 0.5
b. 2
c. 4
d. 0.25

Answer: a

Көбейтіндіні екі ұзындыққа бөл; косинус квадраты 1/2.

Тексеру өрнегі: 2^2/(2^2*(1^2+1^2))

Visual: null

Digest: 8f73169ce9a6c9e1b63fb78003fdfcdc944a78b4495ae49f03fc53258dcfd187

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_05_v1

apply / variation / medium · version 1 / revision 2

Қарама-қарсы бағыт

a=(1;2;3), b=(−2;−4;−6). Бұрыш неше градус?

b. 0
c. 90
d. 60
a. 180

Answer: a

b=−2a; бағыттары қарама-қарсы.

Тексеру өрнегі: 180

Visual: null

Digest: 543e71c2863c9a71537e9e2478f7e58f6e177528a00472bd37188ec82507938b

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_06_v1

transfer / transfer / medium · version 1 / revision 2

Екі кабельдің бұрышы

O-дан A(1;1;0), B(1;0;1) кабельдері тартылған. AOB бұрышы неше градус?

c. 45
d. 30
a. 60
b. 90

Answer: a

Көбейтінді 1, екі ұзындық √2; cos=1/2.

Тексеру өрнегі: 60

Visual: null

Digest: 4cc541baef8eb001f949003c89ab239550eefac875b515d691371eaee706c42a

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_07_v1

transfer / transfer / hard · version 1 / revision 3

Косинус квадраты

a=(1;2;2), b=(2;1;2). Бұрыш косинусының квадраты қандай?

d. 16/81
a. 64/81
b. 8/9
c. 1

Answer: a

Көбейтінді 8, ұзындықтар 3; cos=8/9, квадраты 64/81.

Тексеру өрнегі: (1*2+2*1+2*2)^2/((1^2+2^2+2^2)*(2^2+1^2+2^2))

Visual: {"kind":"geometry","diagram":{"version":1,"type":"vector3d","title":"Кеңістіктегі векторлар","description":"Тек a, b берілген; cos²φ немесе бұрыштың есептелген мәні жоқ.","from":[0,0,0],"to":[1,2,2],"label":"a=(1;2;2)","secondTo":[2,1,2],"secondLabel":"b=(2;1;2)"}}

Digest: 814c4ce44181a3ef817adc1dda36c4b6991fb335aceab18b6d6b02d5515b5ca1

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_08_v1

recall / recall / easy · version 1 / revision 1

Бағыттас векторлар

b=3a және a≠0. Бұрыш неше градус?

a. 0
b. 180
c. 90
d. 60

Answer: a

Оң көбейткіш бағытты сақтайды.

Тексеру өрнегі: 0

Visual: null

Digest: fdd1b3dfb8d7f42d727b41f4c68fa5056df076d41d1c0d905e86b464229a3adb

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_09_v1

recall / recall / medium · version 1 / revision 2

Тік бұрыш шарты

a=(1;1;0), b=(1;−1;0). Бұрыш неше градус?

b. 45
c. 60
d. 180
a. 90

Answer: a

1−1=0 және екі вектор нөлдік емес.

Тексеру өрнегі: 90

Visual: null

Digest: 4e145159d296ba9218761c5f07a720c4e1619ca665a4894265afa85755ac237a

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_e_vector_3d_angle_10_v1

challenge / exam_mix / hard · version 1 / revision 2

Бұрыш пен параметрді ажырат

a=(1;0;0), b=(t;0;1), t>0. Бұрыш 45° болса, t² қандай?

c. 4
d. 2
a. 1
b. 0

Answer: a

cosφ=t/√(t²+1). Квадраттап t²/(t²+1)=1/2 аламыз; t²=1. Оң t шарты 45° бұрышпен үйлеседі.

Тексеру өрнегі: 1

Visual: null

Digest: 61c7940522ba3f560adfcbbc36f89e32bd837b9f2c0427e6bf568e1ee099e8e3

Warnings: Automatic validation does not establish educational quality or language quality
