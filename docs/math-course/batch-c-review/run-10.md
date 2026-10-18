# Batch C / run 10

- Геометриялық прогрессияның қосындысы (`math@2026/skill/geometric_sum`)
- Шексіз кемімелі геометриялық прогрессия (`math@2026/skill/infinite_geometric_sum`)

20 units; all needs_review. Automatic checks are not founder approval.

## cf_math_c_geometric_sum_01_v1

learn / concept / easy · version 1 / revision 1

Геометриялық қосынды

q≠1 болса S_n=b₁(q^n−1)/(q−1). q=1 болса S_n=nb₁. Бұл формулада q^n бар, ал соңғы мүшеде q^(n−1). Теріс q кезінде де формула жарамды, таңбаларды сақта.

Visual: null

Digest: 89c174378f5303401308bfc10ad2e7e40854a93c551d33f9d04b5e2d133d82ca

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_02_v1

learn / worked_example / medium · version 1 / revision 1

Төрт мүшелі қосынды

2+6+18+54 үшін b₁=2,q=3,n=4. S₄=2(3⁴−1)/(3−1)=80. Соңғы мүше 54, ол қосынды емес.

Visual: null

Digest: ae7e0c2be818c7ce628c14d952d2c2512991a4437585b4c94a7252b947e3547a

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_03_v1

apply / solve / easy · version 1 / revision 1

Өсетін қосынды

b₁=1,q=2. S₅ қандай?

a. 31
b. 32
c. 16
d. 15

Answer: a

1+2+4+8+16=31. Қосынды формуласы q⁵ қолданады.

Тексеру өрнегі: (2^5-1)/(2-1)

Visual: null

Digest: c3400f25d82431b9f5cfe5f84e5a19ca01a93f1219521658a8a48da944242881

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_04_v1

apply / error_diagnosis / medium · version 1 / revision 1

Қосындыдағы дәреже қатесі

Оқушы b₁=3,q=2 үшін S₃=3(2²−1) деді. Дұрыс S₃ қандай?

b. 9
c. 12
d. 24
a. 21

Answer: a

Үш мүшенің қосындысы 3+6+12=21; q^n=2³.

Тексеру өрнегі: 3*(2^3-1)

Visual: null

Digest: 32f4eaeaa85d78cfd1b8a52c00944fdaffc676f2c9553496908c45b29aec54f2

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_05_v1

apply / variation / medium · version 1 / revision 1

Теріс еселіктің қосындысы

1−2+4−8+16 қосындысы қандай?

c. -11
d. 16
a. 11
b. 31

Answer: a

Таңбалар ауысады. Қосынды 11; барлық мүшені оң деп қосуға болмайды.

Тексеру өрнегі: 1-2+4-8+16

Visual: null

Digest: 1895d4a87970d81e14cc4c8f9c712b2f6ebc3951b5065afebe840fefd62ed9c9

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_06_v1

transfer / transfer / medium · version 1 / revision 1

Үш кезеңдегі салым

Салымдар 100,200,400 ₸. Үш кезеңдегі жалпы салым қандай?

d. 600
a. 700
b. 400
c. 800

Answer: a

b₁=100,q=2,n=3. S=700; соңғы салым 400.

Тексеру өрнегі: 100+200+400

Visual: null

Digest: 11ac2d2718a5da889e0e52bb47db7958bdfdee4382746393a8ef9e0134ec772d

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_07_v1

transfer / transfer / hard · version 1 / revision 1

Төмендейтін жүк

Жүк мөлшерлері 64,32,16,8 кг. Төрт жеткізудің жалпы массасы қандай?

a. 120
b. 128
c. 96
d. 112

Answer: a

q=1/2, шекті төрт мүшені қос. Шексіз қосынды 128 бұл сұраққа жауап емес.

Тексеру өрнегі: 64+32+16+8

Visual: null

Digest: 62d02916a75e2a6c252dd96b6806b316f4f3ff0f202b4a2248769a61817cf59f

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_08_v1

recall / recall / easy · version 1 / revision 1

q=1 ерекшелігі

b₁=7,q=1,n=6. S₆ қандай?

b. 7
c. 0
d. 49
a. 42

Answer: a

q−1 нөл болғандықтан жалпы бөлшек формула қолданылмайды; алты бірдей 7-ні қос.

Тексеру өрнегі: 7*6

Visual: null

Digest: 7d181050bddf25cdfd3b04d4e737813c49cb693214e73ea3346f65b86b1135cc

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_09_v1

recall / recall / medium · version 1 / revision 1

Екі мүшелі қосынды

b₁=5,q=−3. S₂ қандай?

c. -15
d. 10
a. -10
b. 20

Answer: a

Мүшелер 5 және −15; қосынды −10.

Тексеру өрнегі: 5+5*(-3)

Visual: null

Digest: a33d198e205b04b2762ad00585de440249affeb3383bb9aeb75c1c72e4ba7615

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_geometric_sum_10_v1

challenge / exam_mix / hard · version 1 / revision 1

Қосындыдан n табу

b₁=2,q=3,S_n=80, n≥1 бүтін. n қандай?

d. 6
a. 4
b. 3
c. 5

Answer: a

S_n=3^n−1=80 ⇒3^n=81 ⇒n=4. Соңғы мүшені емес, қосындыны теңестір.

Тексеру өрнегі: 4

Visual: null

Digest: 83a11355b14e4e0cbcd2c5ba634dcaf937574842e3041c071a168e8ed9c8af6a

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_01_v1

learn / concept / easy · version 1 / revision 1

Шексіз қосындының жинақталуы

|q|<1 болғанда геометриялық қатардың S=b₁/(1−q) шексіз қосындысы бар. q=1, |q|>1 және q=−1 үшін бұл формула жинақталған қосынды бермейді. Теріс q шамалары кемісе де таңбалары ауысады.

Visual: null

Digest: c253b2ddbce8e4f4a901b251d841496bdc4c8847334e69d6cf115bc8f6dc05fa

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_02_v1

learn / worked_example / medium · version 1 / revision 1

Таңба ауысатын жинақ

6−3+1.5−0.75+... үшін q=−1/2. |q|<1, S=6/(1+1/2)=4. 1−q бөлімінде теріс q қосуға айналады.

Visual: null

Digest: ae0b051eca6891ee819300b0e77ecb56419d3d61270ae796ed11dbfc058cfcca

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_03_v1

apply / solve / easy · version 1 / revision 1

Оң кемімелі қатар

8+4+2+... шексіз қосындысы қандай?

b. 14
c. 12
d. 8
a. 16

Answer: a

q=1/2, сондықтан S=8/(1−1/2)=16.

Тексеру өрнегі: 8/(1-1/2)

Visual: null

Digest: ccb52e77ecb83f433fd1eb3bf5d8e712e52928577e4647679d12c79f19262733

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_04_v1

apply / error_diagnosis / medium · version 1 / revision 1

Теріс q белгісін түзету

3−1.5+0.75−... үшін оқушы бөлімді 1−1/2 алды. Дұрыс қосынды қандай?

c. 3
d. 1.5
a. 2
b. 6

Answer: a

q=−1/2. Бөлім 1−q=1.5, қосынды 2.

Тексеру өрнегі: 3/(1+1/2)

Visual: null

Digest: f81609d0a73bfd0aa10fab931fbaf85a8d505db2f3a5fcc359737a38e1299826

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_05_v1

apply / variation / medium · version 1 / revision 1

Жинақталуды тексеру

q=−2,−1,1/2,2 мәндерінің нешеуінде нөлден өзге b₁ үшін шексіз қосынды жинақталады?

d. 4
a. 1
b. 2
c. 3

Answer: a

Тек |1/2|<1. −1-де мүшелер нөлге ұмтылмайды.

Тексеру өрнегі: 1

Visual: null

Digest: da7c4b727d139f61adcad93662dbf7eff7629795c82de456cb127460bf3a3713

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_06_v1

transfer / transfer / medium · version 1 / revision 1

Секірістер ұзындығы

Қозғалыс қадамдары 12,6,3,... м. Барлық қадамның жалпы ұзындығы қандай?

a. 24
b. 21
c. 18
d. 12

Answer: a

Оң геометриялық қатар q=1/2. Шексіз жүрілген ұзындық 24 м.

Тексеру өрнегі: 12/(1-1/2)

Visual: null

Digest: 180d63c22ce203f85b7d2d655e3c21f8608de86fd06d609d577f00fc4ea14d96

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_07_v1

transfer / transfer / hard · version 1 / revision 1

Қайта жаңғырық

Алғашқы сигнал амплитудасы 9, кейін әр сигнал алдыңғысының үштен бірі. Амплитудалардың шексіз қосындысы қандай?

b. 12
c. 27
d. 9
a. 13.5

Answer: a

q=1/3, S=9/(2/3)=13.5. Бұл соңғы бір сигналдың амплитудасы емес.

Тексеру өрнегі: 9/(1-1/3)

Visual: null

Digest: 9a493f7eef62204580906745ecfba8d62e4e8a5e24edc11b3bd71e4d7431f9a0

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_08_v1

recall / recall / easy · version 1 / revision 1

Жинақталмайтын өсім

1+2+4+... қатарының ақырлы шексіз қосындысы бар ма? Бар болса 1, жоқ болса 0 таңда.

c. 2
d. -1
a. 0
b. 1

Answer: a

q=2, мүшелер нөлге ұмтылмайды. Формуланы шартсыз қолдану −1 деген жалған нәтиже береді.

Тексеру өрнегі: 0

Visual: null

Digest: 8fff4357d4a1ee545fe9ef44cacbbd2eaed498e450dac4e4c22cd2aa37fd7dbf

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_09_v1

recall / recall / medium · version 1 / revision 1

Бірінші мүшені қайтар

q=1/4, шексіз қосынды S=20. b₁ қандай?

d. 80
a. 15
b. 5
c. 25

Answer: a

b₁=S(1−q)=20·3/4=15.

Тексеру өрнегі: 20*(1-1/4)

Visual: null

Digest: 20eba3f05a14c382c6ae8aac04f520ca0ecce0408ad674e9fd0c21289cbd7916

Warnings: Automatic validation does not establish educational quality or language quality

## cf_math_c_infinite_geometric_sum_10_v1

challenge / exam_mix / hard · version 1 / revision 1

Алғашқы екеуінен еселік

Жинақталатын геометриялық қатарда S=18,b₁+b₂=16,q>0. b₁ қандай?

a. 12
b. 16
c. 6
d. 9

Answer: a

b₁=18(1−q), сондықтан алғашқы екеуі 18(1−q²)=16. q²=1/9,q=1/3; b₁=12.

Тексеру өрнегі: 12

Visual: null

Digest: 974db2cd9f732905d555a6f2f31fc624c5ea5b01ef54da101df882c9bcae68ca

Warnings: Automatic validation does not establish educational quality or language quality
