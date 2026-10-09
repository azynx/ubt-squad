# Content Factory pilot review packet

All 60 units are private needs_review drafts. No editorial approval or publication is implied. Automated answer checks do not establish language/pedagogical quality.

## cf_pilot_1_1_v1

Revision: 2; status: needs_review; mechanic: definition
Revision note: Separated principal root from equation solutions; explicit sign convention.

Skill: math@2026/skill/topic_01_reasoning; action: learn / concept; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірдің таңбасы",
    "body": "√36 = 6, себебі 6² = 36 және квадрат түбірдің мәні теріс емес. Ал x² = 36 теңдеуінің екі шешімі бар: x = 6 және x = −6. √36 таңбасы екі шешімді емес, тек 6 санын білдіреді."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_2_v1

Revision: 2; status: needs_review; mechanic: worked-example
Revision note: Worked example contrasts the common invalid root-of-sum shortcut.

Skill: math@2026/skill/topic_01_reasoning; action: learn / worked_example; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Түбірлерді қосудың мысалы",
    "body": "√25 + √9 = 5 + 3 = 8. Ал √(25 + 9) = √34. Бұлар әртүрлі өрнектер: түбірлер қосындысын қосындының түбірімен алмастыруға болмайды. Алдымен әр түбірді есепте, содан кейін қос."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_3_v1

Revision: 2; status: needs_review; mechanic: principal-root
Revision note: Kept answer 7; replaced arbitrary distractors and generic feedback with sign reasoning.

Skill: math@2026/skill/topic_01_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Өрнекте тек бір квадрат түбір бар.",
    "prompt": "√49 мәнін тап.",
    "options": [
      {
        "id": "correct",
        "text": "7"
      },
      {
        "id": "d0",
        "text": "−7"
      },
      {
        "id": "d1",
        "text": "14"
      },
      {
        "id": "d2",
        "text": "49"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "7² = 49. √49 теріс емес, сондықтан жауап 7; −7 — x² = 49 теңдеуінің басқа шешімі.\nТексеру өрнегі: sqrt(49).",
    "evidenceReference": "sqrt(49)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(49)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_4_v1

Revision: 2; status: needs_review; mechanic: subtract-roots
Revision note: Explains separate roots and diagnoses root-of-difference distractor.

Skill: math@2026/skill/topic_01_reasoning; action: apply / variation; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Түбірлердің айырмасы",
    "body": "Азайту таңбасы екі бөлек түбірдің арасында тұр.",
    "prompt": "√81 − √16 мәнін тап.",
    "options": [
      {
        "id": "d0",
        "text": "√65"
      },
      {
        "id": "d1",
        "text": "13"
      },
      {
        "id": "d2",
        "text": "−5"
      },
      {
        "id": "correct",
        "text": "5"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "√81 = 9 және √16 = 4, сондықтан 9 − 4 = 5. √(81 − 16) = √65 — берілген өрнек емес.\nТексеру өрнегі: sqrt(81)-sqrt(16).",
    "evidenceReference": "sqrt(81)-sqrt(16)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(81)-sqrt(16)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_5_v1

Revision: 2; status: needs_review; mechanic: divide-roots
Revision note: Feedback matches division and distinguishes radicands from root values.

Skill: math@2026/skill/topic_01_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Түбірлердің қатынасы",
    "body": "Бөлімдегі түбір де есептелуі керек.",
    "prompt": "√100 ÷ √4 мәнін тап.",
    "options": [
      {
        "id": "d1",
        "text": "20"
      },
      {
        "id": "d2",
        "text": "50"
      },
      {
        "id": "correct",
        "text": "5"
      },
      {
        "id": "d0",
        "text": "25"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "√100 = 10, √4 = 2. Қатынас 10 ÷ 2 = 5; 100 ÷ 4 = 25 — түбір алынбаған сандардың қатынасы.\nТексеру өрнегі: sqrt(100)/sqrt(4).",
    "evidenceReference": "sqrt(100)/sqrt(4)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(100)/sqrt(4)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_6_v1

Revision: 2; status: needs_review; mechanic: area-to-length
Revision note: Clarifies units and exactly which lengths are added in transfer context.

Skill: math@2026/skill/topic_01_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Екі алаңның шеті",
    "body": "Екі шаршы алаңның аудандары 64 м² және 36 м².",
    "prompt": "Әр алаңның бір қабырғасына қоршау қойылады. Екі қоршаудың жалпы ұзындығы қанша метр?",
    "options": [
      {
        "id": "d2",
        "text": "100"
      },
      {
        "id": "correct",
        "text": "14"
      },
      {
        "id": "d0",
        "text": "10"
      },
      {
        "id": "d1",
        "text": "40"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Шаршы қабырғасы ауданның квадрат түбіріне тең: 8 м және 6 м. Бір-бір қабырға ғана қоршалады, сондықтан 8 + 6 = 14 м. Периметрлерді қосу бұл шартқа сәйкес келмейді.\nТексеру өрнегі: sqrt(64)+sqrt(36).",
    "evidenceReference": "sqrt(64)+sqrt(36)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(64)+sqrt(36)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_7_v1

Revision: 2; status: needs_review; mechanic: symmetric-border
Revision note: Transfer now requires interpreting two borders instead of repeating a subtraction.

Skill: math@2026/skill/topic_01_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Жиектің ені",
    "body": "Шаршы раманың сыртқы ауданы 121 см², ал ортасындағы шаршы ойықтың ауданы 9 см². Ойық раманың дәл ортасында.",
    "prompt": "Жиектің бір жағындағы ені қанша сантиметр?",
    "options": [
      {
        "id": "correct",
        "text": "4"
      },
      {
        "id": "d0",
        "text": "8"
      },
      {
        "id": "d1",
        "text": "4.5"
      },
      {
        "id": "d2",
        "text": "7"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Сыртқы қабырға 11 см, ойық қабырғасы 3 см. Айырма 8 см екі қарама-қарсы жиекке бөлінеді: (11 − 3) ÷ 2 = 4 см.\nТексеру өрнегі: (sqrt(121)-sqrt(9))/2.",
    "evidenceReference": "(sqrt(121)-sqrt(9))/2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "(sqrt(121)-sqrt(9))/2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_8_v1

Revision: 2; status: needs_review; mechanic: definition-recall
Revision note: Recall tests principal-root convention without a worked hint.

Skill: math@2026/skill/topic_01_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Түбір мен теңдеу",
    "body": "Көмекші мысалсыз квадрат түбірдің анықтамасын еске түсір.",
    "prompt": "√144 мәнін тап.",
    "options": [
      {
        "id": "correct",
        "text": "12"
      },
      {
        "id": "d0",
        "text": "−12"
      },
      {
        "id": "d1",
        "text": "±12"
      },
      {
        "id": "d2",
        "text": "72"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "12² = 144 және 12 ≥ 0. Жауап 12. ±12 белгісі x² = 144 теңдеуінің шешімдерін білдіреді, √144 мәнін емес.\nТексеру өрнегі: sqrt(144).",
    "evidenceReference": "sqrt(144)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(144)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_9_v1

Revision: 2; status: needs_review; mechanic: product-rule-recall
Revision note: Recall uses a different law and clear root scope without giving the law beforehand.

Skill: math@2026/skill/topic_01_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Түбір астындағы көбейтінді",
    "body": "Түбір таңбасы жақшадағы бүкіл көбейтіндіні қамтиды.",
    "prompt": "√(196 · 4) мәнін тап.",
    "options": [
      {
        "id": "d1",
        "text": "56"
      },
      {
        "id": "d2",
        "text": "200"
      },
      {
        "id": "correct",
        "text": "28"
      },
      {
        "id": "d0",
        "text": "16"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "√(196 · 4) = √196 · √4 = 14 · 2 = 28. 14 + 2 = 16 — түбірлер қосындысы, ал мұнда көбейтінді берілген.\nТексеру өрнегі: sqrt(196*4).",
    "evidenceReference": "sqrt(196*4)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(196*4)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_10_v1

Revision: 2; status: needs_review; mechanic: multi-step-area
Revision note: Challenge combines two roots, width interpretation, rectangular area and subtraction; plausible method distractors.

Skill: math@2026/skill/topic_01_reasoning; action: challenge / exam_mix; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Жолақ пен қалған аудан",
    "body": "Шаршы бақтың ауданы 225 м². Бір шетінің бойынан толық ұзындықтағы тік төртбұрыш жолақ алынды. Жолақтың ені ауданы 81 м² болатын басқа шаршының қабырғасынан 3 м кем.",
    "prompt": "Бақтың қалған ауданы қанша квадрат метр?",
    "options": [
      {
        "id": "d0",
        "text": "36"
      },
      {
        "id": "d1",
        "text": "90"
      },
      {
        "id": "d2",
        "text": "180"
      },
      {
        "id": "correct",
        "text": "135"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бақ қабырғасы √225 = 15 м. Жолақ ені √81 − 3 = 6 м, ауданы 15 · 6 = 90 м². Қалғаны 225 − 90 = 135 м². 36 — еннің квадраты, 90 — алынған жолақ, 180 — енді 3 м деп шатастырған нәтиже.\nТексеру өрнегі: 225-sqrt(225)*(sqrt(81)-3).",
    "evidenceReference": "225-sqrt(225)*(sqrt(81)-3)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "225-sqrt(225)*(sqrt(81)-3)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_1_v1

Revision: 2; status: needs_review; mechanic: definition
Revision note: Replaced blanket laws with explicit definition and multiplication misconception.

Skill: math@2026/skill/topic_02_reasoning; action: learn / concept; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәреже нені білдіреді?",
    "body": "2³ = 2 · 2 · 2 = 8. Негіз — 2, көрсеткіш — 3. 2 · 3 = 6 дәреженің анықтамасы емес: көрсеткіш негізді неше рет көбейтетінімізді көрсетеді."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_2_v1

Revision: 2; status: needs_review; mechanic: worked-example
Revision note: Explains why exponent addition applies specifically to the equal-base product.

Skill: math@2026/skill/topic_02_reasoning; action: learn / worked_example; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Бірдей негіздердің көбейтіндісі",
    "body": "3² · 3³ = (3 · 3) · (3 · 3 · 3) = 3⁵ = 243. Негіздер бірдей болғандықтан көрсеткіштер қосылады: 2 + 3 = 5. Негіздерді қосу немесе көрсеткіштерді көбейту бұл операцияға сәйкес келмейді."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_3_v1

Revision: 2; status: needs_review; mechanic: evaluate-power
Revision note: Keeps browser/API fixture title while giving operation-specific explanation.

Skill: math@2026/skill/topic_02_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "Бұл өрнекте бір ғана дәреже берілген.",
    "prompt": "2⁵ мәнін тап.",
    "options": [
      {
        "id": "d1",
        "text": "25"
      },
      {
        "id": "d2",
        "text": "64"
      },
      {
        "id": "correct",
        "text": "32"
      },
      {
        "id": "d0",
        "text": "10"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "2⁵ = 2 · 2 · 2 · 2 · 2 = 32. 10 — негізді көрсеткішке көбейтудің қате нәтижесі.\nТексеру өрнегі: 2^5.",
    "evidenceReference": "2^5"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "2^5"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_4_v1

Revision: 2; status: needs_review; mechanic: quotient-rule
Revision note: Explicit exponent subtraction, no copied product explanation.

Skill: math@2026/skill/topic_02_reasoning; action: apply / variation; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Бірдей негіздерді бөлу",
    "body": "Бөлімдегі дәреже нөлге тең емес.",
    "prompt": "5³ ÷ 5² мәнін тап.",
    "options": [
      {
        "id": "d1",
        "text": "25"
      },
      {
        "id": "d2",
        "text": "1"
      },
      {
        "id": "correct",
        "text": "5"
      },
      {
        "id": "d0",
        "text": "3125"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бірдей негізді дәрежелер бөлінгенде көрсеткіштер азайтылады: 5³ ÷ 5² = 5^(3−2) = 5. Қосу ережесі көбейтуге арналған.\nТексеру өрнегі: 5^3/5^2.",
    "evidenceReference": "5^3/5^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "5^3/5^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_5_v1

Revision: 2; status: needs_review; mechanic: power-of-power
Revision note: Distinguishes exponent multiplication from exponent addition.

Skill: math@2026/skill/topic_02_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Дәреженің дәрежесі",
    "body": "Жақша ішіндегі бүкіл дәреже квадратталады.",
    "prompt": "(2³)² мәнін тап.",
    "options": [
      {
        "id": "d2",
        "text": "256"
      },
      {
        "id": "correct",
        "text": "64"
      },
      {
        "id": "d0",
        "text": "32"
      },
      {
        "id": "d1",
        "text": "16"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "(2³)² = 2^(3·2) = 2⁶ = 64. Мұнда көрсеткіштер көбейтіледі; 3 + 2 = 5 ережесі екі бөлек дәреженің көбейтіндісіне қатысты.\nТексеру өрнегі: (2^3)^2.",
    "evidenceReference": "(2^3)^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "(2^3)^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_6_v1

Revision: 2; status: needs_review; mechanic: different-base-product
Revision note: Fixes cf_pilot_2_6_v1: counts groups and uses equal-exponent product, not equal-base addition.

Skill: math@2026/skill/topic_02_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Қораптардағы бөлшектер",
    "body": "4 қатарда 4 қораптан бар. Әр қорапта 2 қатарға 2 бөлшектен салынған.",
    "prompt": "Барлық бөлшек саны қанша?",
    "options": [
      {
        "id": "d1",
        "text": "32"
      },
      {
        "id": "d2",
        "text": "256"
      },
      {
        "id": "correct",
        "text": "64"
      },
      {
        "id": "d0",
        "text": "16"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Қораптар саны 4² = 16, әр қорапта 2² = 4 бөлшек. Барлығы 16 · 4 = 64. Негіздер 4 және 2 — әртүрлі, сондықтан көрсеткіштерді тікелей қосуға болмайды. Бірдей көрсеткіш арқылы: 4² · 2² = (4 · 2)² = 8² = 64.\nТексеру өрнегі: 4^2*2^2.",
    "evidenceReference": "4^2*2^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "4^2*2^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_7_v1

Revision: 2; status: needs_review; mechanic: grouping-quotient
Revision note: Fixes cf_pilot_2_7_v1 division rule and contextual quantity.

Skill: math@2026/skill/topic_02_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Заттарды топқа бөлу",
    "body": "81 зат әр топқа 9 заттан бөлінеді; 81 = 3⁴ және 9 = 3².",
    "prompt": "Топтар саны қанша?",
    "options": [
      {
        "id": "correct",
        "text": "9"
      },
      {
        "id": "d0",
        "text": "729"
      },
      {
        "id": "d1",
        "text": "27"
      },
      {
        "id": "d2",
        "text": "3"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Топ саны 81 ÷ 9 = 9. Бірдей негізді дәрежелердің бөліндісі: 3⁴ ÷ 3² = 3^(4−2) = 3² = 9. Көрсеткіштер азайтылады, қосылмайды.\nТексеру өрнегі: 3^4/3^2.",
    "evidenceReference": "3^4/3^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "3^4/3^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_8_v1

Revision: 2; status: needs_review; mechanic: signed-base-recall
Revision note: Recall tests notation and sign, not another positive square.

Skill: math@2026/skill/topic_02_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Теріс негіздің квадраты",
    "body": "Жақшаның дәрежеге әсерін еске түсір.",
    "prompt": "(−7)² мәнін тап.",
    "options": [
      {
        "id": "d1",
        "text": "14"
      },
      {
        "id": "d2",
        "text": "−14"
      },
      {
        "id": "correct",
        "text": "49"
      },
      {
        "id": "d0",
        "text": "−49"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "(−7)² = (−7) · (−7) = 49. Жақша болмаса, −7² = −(7²) = −49 болар еді.\nТексеру өрнегі: (-7)^2.",
    "evidenceReference": "(-7)^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "(-7)^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_9_v1

Revision: 2; status: needs_review; mechanic: combined-rule-recall
Revision note: Recall combines product/quotient rules with plausible exponent errors.

Skill: math@2026/skill/topic_02_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Көрсеткіштерді біріктіру",
    "body": "Бір өрнекте көбейту де, бөлу де бар.",
    "prompt": "5² · 5³ ÷ 5⁴ мәнін тап.",
    "options": [
      {
        "id": "d1",
        "text": "125"
      },
      {
        "id": "d2",
        "text": "1953125"
      },
      {
        "id": "correct",
        "text": "5"
      },
      {
        "id": "d0",
        "text": "25"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Алдымен көбейткенде көрсеткіштер қосылады, бөлгенде азайтылады: 5^(2+3−4) = 5¹ = 5. Барлық көрсеткіштерді қосу — бөлу таңбасын елемеу.\nТексеру өрнегі: 5^2*5^3/5^4.",
    "evidenceReference": "5^2*5^3/5^4"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "5^2*5^3/5^4"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_10_v1

Revision: 2; status: needs_review; mechanic: multi-step-group-overhead
Revision note: Challenge requires grouping, base conversion and distinguishing per-file/per-group overhead.

Skill: math@2026/skill/topic_02_reasoning; action: challenge / exam_mix; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Файлдар мен жинақтар",
    "body": "Архивте 4³ файл бар. Әр файлдың көлемі 2⁵ КБ. Бір жинаққа 2⁴ файл салынады. Әр жинаққа қосымша 2³ КБ қызметтік ақпарат тіркеледі.",
    "prompt": "Барлық жинақтардың қызметтік ақпаратымен бірге жалпы көлемі қанша КБ?",
    "options": [
      {
        "id": "d1",
        "text": "2056"
      },
      {
        "id": "d2",
        "text": "2560"
      },
      {
        "id": "correct",
        "text": "2080"
      },
      {
        "id": "d0",
        "text": "2048"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "4³ = 64 файл: негізгі көлем 64 · 32 = 2048 КБ. Жинақ саны 64 ÷ 16 = 4; қосымша ақпарат 4 · 8 = 32 КБ. Жалпы 2048 + 32 = 2080 КБ. 2056 тек бір жинақтың ақпаратын қосады; 2560 ақпаратты әр файлға қосады.\nТексеру өрнегі: 4^3*2^5+(4^3/2^4)*2^3.",
    "evidenceReference": "4^3*2^5+(4^3/2^4)*2^3"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "4^3*2^5+(4^3/2^4)*2^3"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_1_v1

Revision: 2; status: needs_review; mechanic: accumulator-lesson
Revision note: Introduces accumulator and print indentation with explicit intermediate states.

Skill: cs@2026/skill/loops; action: learn / predict_output; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Цикл және жинақтау",
    "body": "total бастапқыда 0. Цикл 1, 2, 3 мәндерін ретімен алады: қосынды 1 → 3 → 6. Шегініс цикл денесін көрсетеді; print циклден кейін тұрғандықтан бір ғана 6 шығарады.",
    "code": "total = 0\nfor n in [1, 2, 3]:\n    total += n\nprint(total)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_2_v1

Revision: 2; status: needs_review; mechanic: conditional-example
Revision note: Worked example introduces counting rather than duplicating the sum lesson.

Skill: cs@2026/skill/loops; action: learn / trace; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Шартпен санау мысалы",
    "body": "Цикл барлық төрт мәнді қарайды, бірақ n > 4 шартына тек 7 және 5 сәйкес келеді. count — мәндердің қосындысы емес, сәйкес элементтердің саны; нәтижесі 2.",
    "code": "count = 0\nfor n in [2, 7, 4, 5]:\n    if n > 4:\n        count += 1\nprint(count)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_3_v1

Revision: 2; status: needs_review; mechanic: trace
Revision note: Retains one independently checked basic accumulator fixture.

Skill: cs@2026/skill/loops; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Қосындыны қадағалау",
    "body": "total әр айналымда алдыңғы мәнін сақтайды.",
    "prompt": "Экранға қандай сан шығады?",
    "options": [
      {
        "id": "correct",
        "text": "13"
      },
      {
        "id": "d0",
        "text": "2"
      },
      {
        "id": "d1",
        "text": "11"
      },
      {
        "id": "d2",
        "text": "26"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "total: 0 → 4 → 11 → 13. print циклден кейін; соңғы n = 2 қосындының орнына шықпайды.",
    "code": "total = 0\nfor n in [4, 7, 2]:\n    total += n * 1\nprint(total)"
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      4,
      7,
      2
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_4_v1

Revision: 2; status: needs_review; mechanic: bug
Revision note: Apply identifies overwrite bug instead of another numeric sum.

Skill: cs@2026/skill/loops; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Жинақтау қатесін тап",
    "body": "Мақсат — 3, 5, 8 сандарының қосындысын шығару. Бағдарлама қазір 8 шығарады.",
    "prompt": "Қай өзгеріс мақсатқа жеткізеді?",
    "options": [
      {
        "id": "d1",
        "text": "total = 0 жолын total = 1 деп өзгерту"
      },
      {
        "id": "d2",
        "text": "for n in [3, 5, 8] жолын алып тастау"
      },
      {
        "id": "correct",
        "text": "total = n жолын total += n жолымен ауыстыру"
      },
      {
        "id": "d0",
        "text": "print(total) жолын цикл ішіне жылжыту"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "total = n әр айналымда алдыңғы қосындыны өшіреді. total += n 0 → 3 → 8 → 16 жинақтайды. print-ті жылжыту қате жинақтауды түзетпейді.",
    "code": "total = 0\nfor n in [3, 5, 8]:\n    total = n\nprint(total)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_3_5_v1

Revision: 2; status: needs_review; mechanic: condition-change
Revision note: Apply distinguishes inclusive threshold, count and sum.

Skill: cs@2026/skill/loops; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Шарт шекарасын өзгерту",
    "body": "Бастапқы кодтағы n > 4 шарты n >= 4 шартына ауыстырылсын.",
    "prompt": "Өзгертілген код не шығарады?",
    "options": [
      {
        "id": "d2",
        "text": "10"
      },
      {
        "id": "correct",
        "text": "2"
      },
      {
        "id": "d0",
        "text": "1"
      },
      {
        "id": "d1",
        "text": "3"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "6 және 4 жаңа шарттан өтеді, 1 өтпейді. count 2 болады. 1 — бастапқы шарттың нәтижесі, 10 — санаудың орнына мәндерді қосу.",
    "code": "count = 0\nfor n in [6, 1, 4]:\n    if n > 4:\n        count += 1\nprint(count)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_3_6_v1

Revision: 2; status: needs_review; mechanic: choose-fragment
Revision note: Transfer selects filtering/aggregation method in a sensor context.

Skill: cs@2026/skill/loops; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Қоймадағы жарамды өлшемдер",
    "body": "Өлшемдердің −1 мәні сенсор қатесін білдіреді. Оны өткізіп, қалған өлшемдерді қосу керек.",
    "prompt": "Цикл ішіндегі бос орынға қай үзінді керек?",
    "options": [
      {
        "id": "d1",
        "text": "if n >= 0:\n    total = n"
      },
      {
        "id": "d2",
        "text": "if n >= 0:\n    total += 1"
      },
      {
        "id": "correct",
        "text": "if n >= 0:\n    total += n"
      },
      {
        "id": "d0",
        "text": "if n < 0:\n    total += n"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "n >= 0 қатесіз өлшемдерді таңдайды; += n олардың мәндерін қосады. Нәтиже 2 + 8 + 5 = 15. Қалған үзінділер қате мәндерді қосады, жинақтауды өшіреді немесе тек санайды.",
    "code": "total = 0\nfor n in [2, -1, 8, 5]:\n    # бос орын\nprint(total)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_3_7_v1

Revision: 2; status: needs_review; mechanic: partial-trace-context
Revision note: Transfer tracks intermediate state and subtraction rather than complete sum.

Skill: cs@2026/skill/loops; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Бос орындар қашан бітеді?",
    "body": "Үш брондау кезекпен өңделеді. Әр брондау орын санын азайтады.",
    "prompt": "Алғашқы екі айналымнан кейін remaining қандай болады?",
    "options": [
      {
        "id": "d0",
        "text": "2"
      },
      {
        "id": "d1",
        "text": "8"
      },
      {
        "id": "d2",
        "text": "10"
      },
      {
        "id": "correct",
        "text": "3"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бастапқы 10 орыннан алдымен 3, содан кейін 4 алынады: 10 → 7 → 3. Соңғы 1 орындық брондау әлі өңделген жоқ.",
    "code": "remaining = 10\nfor booked in [3, 4, 1]:\n    remaining -= booked\nprint(remaining)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_3_8_v1

Revision: 2; status: needs_review; mechanic: range-recall
Revision note: Recall tests exclusive range boundary.

Skill: cs@2026/skill/loops; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "range шекарасы",
    "body": "Көмекші мысалсыз range беретін мәндерді анықта.",
    "prompt": "Код не шығарады?",
    "options": [
      {
        "id": "correct",
        "text": "6"
      },
      {
        "id": "d0",
        "text": "10"
      },
      {
        "id": "d1",
        "text": "3"
      },
      {
        "id": "d2",
        "text": "4"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "range(1, 4) мәндері 1, 2, 3. Қосынды 6; 4 циклге кірмейді, сондықтан 10 емес.",
    "code": "total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_3_9_v1

Revision: 2; status: needs_review; mechanic: output-order-recall
Revision note: Recall reconstructs interleaved output and indentation.

Skill: cs@2026/skill/loops; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "print қай жерде?",
    "body": "Шегіністер мен командалардың орындалу ретін қадағала.",
    "prompt": "Шығыс жолдары қандай ретпен беріледі?",
    "options": [
      {
        "id": "correct",
        "text": "2, 4, 3, 6"
      },
      {
        "id": "d0",
        "text": "2, 3, 4, 6"
      },
      {
        "id": "d1",
        "text": "4, 6"
      },
      {
        "id": "d2",
        "text": "2, 3"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "n = 2 кезінде алдымен 2, кейін 4; n = 3 кезінде алдымен 3, кейін 6 шығады. Барлық n мәндерін алдымен басып шығару кодтың ретіне сәйкес емес.",
    "code": "for n in [2, 3]:\n    print(n)\n    print(n * 2)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_3_10_v1

Revision: 2; status: needs_review; mechanic: nested-filter-aggregate
Revision note: Challenge traces nested lists, inclusive filtering and two accumulators with method distractors.

Skill: cs@2026/skill/loops; action: challenge / unt_challenge; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Екі залдың есебі",
    "body": "Әр ішкі тізім бір залдағы орын топтарын білдіреді. Екі есептегіштің өзгерісін қадағала.",
    "prompt": "Кодтың шығысын таңда: total, содан кейін count.",
    "options": [
      {
        "id": "d2",
        "text": "17 5"
      },
      {
        "id": "correct",
        "text": "14 3"
      },
      {
        "id": "d0",
        "text": "14 2"
      },
      {
        "id": "d1",
        "text": "11 2"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бірінші залда тек 4 өтеді: total = 4, count = 1. Екіншісінде 7 және 3 өтеді: total = 14, count = 3. 3 шекараға тең болғандықтан есептеледі. 14 2 топтардың орнына залдарды санайды; 11 2 қатаң > шартын қолданады; 17 5 сүзгіні мүлде қолданбайды.",
    "code": "total = 0\ncount = 0\nfor hall in [[2, 4], [7, 1, 3]]:\n    for seats in hall:\n        if seats >= 3:\n            total += seats\n            count += 1\nprint(total, count)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_1_v1

Revision: 2; status: needs_review; mechanic: index-lesson
Revision note: Separates position from stored value with explicit mapping.

Skill: cs@2026/skill/lists; action: learn / predict_output; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Индекс пен мән",
    "body": "values = [10, 20, 30] тізімінде индекс 0 мәні 10-ға, индекс 1 мәні 20-ға, индекс 2 мәні 30-ға сәйкес келеді. Индекс — элементтің орны, элементтің өзі емес. values[1] нәтижесі 20.",
    "code": "values = [10, 20, 30]\nprint(values[1])"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_2_v1

Revision: 2; status: needs_review; mechanic: mutation-example
Revision note: Worked example introduces assignment and append instead of repeated indexing.

Skill: cs@2026/skill/lists; action: learn / trace; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімді өзгерту мысалы",
    "body": "values[1] = values[0] + 5 екінші элементті 7-ге өзгертеді. Тізім [2, 7, 4] болады. append(9) соңына жаңа элемент қосады: [2, 7, 4, 9]. Бар элементті ауыстыру мен жаңа элемент қосу әртүрлі операция.",
    "code": "values = [2, 3, 4]\nvalues[1] = values[0] + 5\nvalues.append(9)\nprint(values)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_3_v1

Revision: 2; status: needs_review; mechanic: index
Revision note: Retains one independently checked zero-based index fixture.

Skill: cs@2026/skill/lists; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Элементтің индексі",
    "body": "Бірінші элементтің индексі 0.",
    "prompt": "Экранға қандай сан шығады?",
    "options": [
      {
        "id": "d2",
        "text": "1"
      },
      {
        "id": "correct",
        "text": "7"
      },
      {
        "id": "d0",
        "text": "4"
      },
      {
        "id": "d1",
        "text": "2"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "values[1] — екінші элемент, оның мәні 7. 1 — индекс, нәтиже емес.",
    "code": "values = [4, 7, 2]\nprint(values[1])"
  },
  "answerModel": {
    "kind": "index",
    "values": [
      4,
      7,
      2
    ],
    "indices": [
      1
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_4_v1

Revision: 2; status: needs_review; mechanic: bug
Revision note: Apply fixes off-by-one access with plausible code alternatives.

Skill: cs@2026/skill/lists; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Соңғы элемент қатесі",
    "body": "Үш элементті тізім үшін бұл код IndexError береді. Соңғы элементті шығару керек.",
    "prompt": "Қай жол дұрыс ауыстыру болады?",
    "options": [
      {
        "id": "d1",
        "text": "print(values[0])"
      },
      {
        "id": "d2",
        "text": "print(values[len(values) + 1])"
      },
      {
        "id": "correct",
        "text": "print(values[len(values) - 1])"
      },
      {
        "id": "d0",
        "text": "print(values[len(values)])"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "len(values) = 3, жарамды индекстер 0, 1, 2. Соңғы индекс len(values) − 1 = 2. values[0] бірінші элементті шығарады.",
    "code": "values = [3, 5, 8]\nprint(values[len(values)])"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_5_v1

Revision: 2; status: needs_review; mechanic: append-length
Revision note: Apply combines length and negative index without numeric-template duplication.

Skill: cs@2026/skill/lists; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Жаңа элементтен кейін",
    "body": "append тізімнің соңына бір элемент қосады.",
    "prompt": "Код не шығарады?",
    "options": [
      {
        "id": "d0",
        "text": "3 9"
      },
      {
        "id": "d1",
        "text": "4 4"
      },
      {
        "id": "d2",
        "text": "3 4"
      },
      {
        "id": "correct",
        "text": "4 9"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Тізім [6, 1, 4, 9] болады: ұзындығы 4, соңғы элементі 9. values[-1] соңғы элементті таңдайды.",
    "code": "values = [6, 1, 4]\nvalues.append(9)\nprint(len(values), values[-1])"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_6_v1

Revision: 2; status: needs_review; mechanic: choose-mutation-fragment
Revision note: Transfer distinguishes rebinding loop variable from modifying list elements.

Skill: cs@2026/skill/lists; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Температураларды түзету",
    "body": "Сенсор әр мәнді 2 градусқа кем жазған. Барлық элементті орнына өзгертіп, 2 қосу керек.",
    "prompt": "Қай цикл бастапқы тізімді дұрыс түзетеді?",
    "options": [
      {
        "id": "correct",
        "text": "for i in range(len(values)):\n    values[i] += 2"
      },
      {
        "id": "d0",
        "text": "for n in values:\n    n += 2"
      },
      {
        "id": "d1",
        "text": "for i in range(len(values)):\n    values[i] = 2"
      },
      {
        "id": "d2",
        "text": "for i in range(1, len(values)):\n    values[i] += 2"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекс арқылы values[i] += 2 тізімнің өзін [4, 10, 7] етеді. n += 2 тек цикл айнымалысын өзгертеді; = 2 мәндерді жоғалтады; range(1, ...) бірінші элементті өткізіп жібереді.",
    "code": "values = [2, 8, 5]\n# түзету циклі\nprint(values)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_7_v1

Revision: 2; status: needs_review; mechanic: inventory-mutation
Revision note: Transfer uses stateful list update and extension in a new context.

Skill: cs@2026/skill/lists; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Қойма қалдығы",
    "body": "Тізім үш сөренің қорын сақтайды. Бірінші сөреден 2 зат алынды, содан кейін бос жаңа сөре қосылды.",
    "prompt": "Өзгерістерден кейін тізім қандай?",
    "options": [
      {
        "id": "correct",
        "text": "[7, 3, 7, 0]"
      },
      {
        "id": "d0",
        "text": "[9, 1, 7, 0]"
      },
      {
        "id": "d1",
        "text": "[7, 3, 7]"
      },
      {
        "id": "d2",
        "text": "[9, 3, 7, 0]"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "stock[0] бірінші сөрені 9 − 2 = 7 етеді. append(0) төртінші сөрені қосады; екінші және үшінші сөрелер өзгермейді.",
    "code": "stock = [9, 3, 7]\nstock[0] -= 2\nstock.append(0)\nprint(stock)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_8_v1

Revision: 2; status: needs_review; mechanic: slice-recall
Revision note: Recall retrieves slicing bounds rather than a repeated element sum.

Skill: cs@2026/skill/lists; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тілім шекарасы",
    "body": "Көмекші мысалсыз тілімнің шекараларын еске түсір.",
    "prompt": "Код не шығарады?",
    "options": [
      {
        "id": "correct",
        "text": "[2, 6]"
      },
      {
        "id": "d0",
        "text": "[5, 2]"
      },
      {
        "id": "d1",
        "text": "[2, 6, 9]"
      },
      {
        "id": "d2",
        "text": "[6, 9]"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "values[1:3] индекстері 1 және 2 болатын 2, 6 элементтерін алады. Индекс 3-тегі 9 кірмейді.",
    "code": "values = [5, 2, 6, 9]\nprint(values[1:3])"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_9_v1

Revision: 2; status: needs_review; mechanic: swap-recall
Revision note: Recall tests simultaneous assignment semantics.

Skill: cs@2026/skill/lists; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Екі элементті алмастыру",
    "body": "Екі элементті алмастырудан кейінгі тізімді анықта.",
    "prompt": "Код не шығарады?",
    "options": [
      {
        "id": "d1",
        "text": "[7, 4, 7]"
      },
      {
        "id": "d2",
        "text": "[4, 7, 1]"
      },
      {
        "id": "correct",
        "text": "[1, 4, 7]"
      },
      {
        "id": "d0",
        "text": "[1, 4, 1]"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Оң жақта бастапқы 1 және 7 сақталады, кейін бірінші және соңғы орынға жазылады. Нәтиже [1, 4, 7]; бір мән екі рет көшірілмейді.",
    "code": "values = [7, 4, 1]\nvalues[0], values[-1] = values[-1], values[0]\nprint(values)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_4_10_v1

Revision: 2; status: needs_review; mechanic: stateful-transform-filter
Revision note: Challenge combines sequential mutation, branch choice and filtering; distractors expose two distinct misconceptions.

Skill: cs@2026/skill/lists; action: challenge / unt_challenge; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Түзету және сүзгілеу",
    "body": "Код бастапқы тізімді біртіндеп өзгертеді; келесі айналым жаңа жазылған мәнді пайдаланады.",
    "prompt": "Код не шығарады?",
    "options": [
      {
        "id": "d1",
        "text": "[3, 5, 10] [5, 10]"
      },
      {
        "id": "d2",
        "text": "[3, 8, 2] [8]"
      },
      {
        "id": "correct",
        "text": "[3, 5, 10] [10]"
      },
      {
        "id": "d0",
        "text": "[3, 5, 6] [6]"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "i = 1: 8 > 3, сондықтан values[1] = 3 + 2 = 5. i = 2: 2 ≤ жаңа 5, сондықтан values[2] = 2 · 5 = 10. Соңғы тізім [3, 5, 10]; n > 5 сүзгісі тек 10-ды алады. [3, 5, 6] бұрынғы мәнді пайдалану қатесінен, [5, 10] шекараны қосудан шығады.",
    "code": "values = [3, 8, 2]\nfor i in range(1, len(values)):\n    if values[i] > values[i - 1]:\n        values[i] = values[i - 1] + 2\n    else:\n        values[i] = 2 * values[i - 1]\nselected = []\nfor n in values:\n    if n > 5:\n        selected.append(n)\nprint(values, selected)"
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_1_v1

Revision: 2; status: needs_review; mechanic: method-result-lesson
Revision note: Explicitly teaches purpose/method/result separation.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: learn / read; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Мақсат, әдіс және нәтиже",
    "body": "Сынып жарықтың өсімдікке әсерін зерттеді. Екі бірдей өсімдіктің бірін жарыққа, екіншісін көлеңкеге қойып, бойын күн сайын өлшеді. Бір аптадан соң бойлары 12 см және 9 см болды.\nМақсат — жарықтың әсерін білу; әдіс — жағдайларды өзгертіп, күнделікті өлшеу; нәтиже — 12 см және 9 см. Сұрақ әдісті сұраса, өлшенген сандарды таңдау жеткіліксіз."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_5_2_v1

Revision: 2; status: needs_review; mechanic: main-idea-worked
Revision note: Worked interpretation includes confounding factor and distinguishes result from causal claim.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: learn / main_idea; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіннің негізгі ойы",
    "body": "Топ су шығынын екі күн өлшеді: 12 л және 8 л. Екінші күні шүмекке үнемдегіш орнатылды, бірақ оқушылар саны да аз болды.\nНегізгі ой — су шығыны азайғанымен, себебін тек үнемдегішке телуге дерек жеткіліксіз. «4 л үнемделді» — нәтиже; «үнемдегіш міндетті түрде себеп болды» — мәтін дәлелдемеген тұжырым. Салыстыруда басқа жағдайлардың да өзгергенін байқа."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_5_3_v1

Revision: 2; status: needs_review; mechanic: method-identification
Revision note: Audited method key against actual collection action, separated analysis and purpose.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Оқу уақытын жинау әдісі",
    "body": "Сынып кітап оқуға бөлінген уақытты зерттеді. Он оқушы жеті күн бойы әр кеште оқуға жұмсаған минуттарын жеке күнделікке жазды. Жеті күннен кейін жазбалар салыстырылды.",
    "prompt": "Дерек жинау әдісі қандай?",
    "options": [
      {
        "id": "d2",
        "text": "Он оқушының бірдей уақыт оқығаны"
      },
      {
        "id": "correct",
        "text": "Оқушылардың күн сайын оқу уақытын күнделікке тіркеуі"
      },
      {
        "id": "d0",
        "text": "Оқу уақытының жеті күннен кейін салыстырылуы"
      },
      {
        "id": "d1",
        "text": "Кітап оқуға бөлінген уақытты зерттеу мақсаты"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Минуттарды күн сайын тіркеу — бастапқы деректі жинау әрекеті. Кейін салыстыру — талдау; зерттеу тақырыбы — мақсат. Бірдей уақыт оқыды деген нәтиже мәтінде жоқ."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_4_v1

Revision: 2; status: needs_review; mechanic: purpose
Revision note: Purpose question is distinct from method/result; removes ambiguous copied sentences.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Тәжірибенің мақсаты",
    "body": "Оқушылар жарықтың тұқым өсуіне әсерін білгісі келді. Бірдей тұқым мен су мөлшері бар екі ыдыстың бірі жарықта, бірі көлеңкеде тұрды. Өскіннің бойы күн сайын өлшенді.",
    "prompt": "Тәжірибе қандай сұраққа жауап іздейді?",
    "options": [
      {
        "id": "correct",
        "text": "Жарық мөлшері тұқымның өсуіне әсер ете ме?"
      },
      {
        "id": "d0",
        "text": "Өскіннің бойын қай құралмен өлшеуге болады?"
      },
      {
        "id": "d1",
        "text": "Екі ыдыстың су мөлшері қаншаға айырмашылық жасайды?"
      },
      {
        "id": "d2",
        "text": "Қай өскіннің бойы міндетті түрде ұзын болады?"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бастапқы сөйлем мақсатты тікелей атайды. Су мөлшері бірдей ұсталған, ол зерттелетін айырмашылық емес. Өлшеу құралы айтылмаған және нәтиже алдын ала белгісіз."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_5_v1

Revision: 2; status: needs_review; mechanic: bounded-conclusion
Revision note: Conclusion now discriminates measured difference from unsupported cause and generalization.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: apply / author_logic; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Деректен шығатын қорытынды",
    "body": "Суды үнемдеу жобасында бір күнгі шығын 12 л, келесі күнгі шығын 8 л болды. Екі күнде қатысушылар саны мен кранды пайдалану уақыты жазылмады.",
    "prompt": "Мәтіндегі дерек тікелей қолдайтын қорытындыны таңда.",
    "options": [
      {
        "id": "d0",
        "text": "Үнемдеу құрылғысы шығынды әр күні дәл 4 л азайтады"
      },
      {
        "id": "d1",
        "text": "Әр оқушы екінші күні аз су пайдаланған"
      },
      {
        "id": "d2",
        "text": "Мектептің жылдық су шығыны үштен бірге азаяды"
      },
      {
        "id": "correct",
        "text": "Тіркелген екі күннің шығыны 4 л-ге айырылған"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "12 − 8 = 4 л — жазылған екі күн туралы ғана нәтиже. Қатысушылар мен пайдалану уақыты белгісіз; тұрақты себеп, жеке оқушы және жылдық көрсеткіш туралы қорытынды жасауға болмайды."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_6_v1

Revision: 2; status: needs_review; mechanic: method-transfer
Revision note: Transfer requires selecting a controlled comparison, not copying a result sentence.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Басқа жағдайдағы әдіс",
    "body": "Екі бөлмедегі дыбыс деңгейін салыстыру керек. Бір бөлме бос, екіншісі оқушыларға толы. Топ дыбыс көзінің қуатын, өлшеу қашықтығын және уақытын бірдей ұстауды ұсынды.",
    "prompt": "Бөлменің бос не толы болуының ықпалын салыстыруға қай жоспар ең сәйкес?",
    "options": [
      {
        "id": "d0",
        "text": "Бір бөлмеде қатты, екіншісінде әлсіз дыбыс қосу"
      },
      {
        "id": "d1",
        "text": "Құралды бір бөлмеде жақын, екіншісінде алыс қою"
      },
      {
        "id": "d2",
        "text": "Бөлмелер туралы оқушылардың ұнатуын сұрау"
      },
      {
        "id": "correct",
        "text": "Екі бөлмеде бірдей қуаттағы дыбысты бірдей қашықтықта және уақытта өлшеу"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Ұсынылған әдіс басқа аталған жағдайларды бірдей ұстап, бос/толы бөлмені салыстырады. Қуат не қашықтықты өзгерту қосымша айырмашылық енгізеді; ұнату дыбыс деңгейінің өлшемі емес."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_7_v1

Revision: 2; status: needs_review; mechanic: causal-transfer
Revision note: Transfer tests confounding, no invented categorical conclusion.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Қағаз туралы тұжырым",
    "body": "Топ қағазды қайта пайдалану жобасын тексерді. Бірінші аптада 30, екінші аптада 18 парақ жұмсалды. Бірақ екінші аптада екі сабақ өткізілмеген. Есеп авторы барлық айырманы қайта пайдалануға байланысты деп жазды.",
    "prompt": "Автор қорытындысының басты кемшілігі қандай?",
    "options": [
      {
        "id": "d1",
        "text": "Екі аптада қағаз мүлде пайдаланылмаған"
      },
      {
        "id": "d2",
        "text": "Қайта пайдалану ешқашан қағазды үнемдемейді"
      },
      {
        "id": "correct",
        "text": "Сабақ санының өзгеруі де шығынға әсер етуі мүмкін екенін елемеген"
      },
      {
        "id": "d0",
        "text": "30 − 18 айырмасын есептеу мүмкін емес"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "12 парақ айырма бар, бірақ екі сабақтың болмауы басқа ықтимал себеп. Мәтін қайта пайдаланудың әсері жоқ екенін де дәлелдемейді. Мәселе арифметикада емес, себепті жалғыз факторға телуде."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_8_v1

Revision: 2; status: needs_review; mechanic: method-recall
Revision note: Recall distinguishes collection from processing without copied lesson wording.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Әдіс пен талдауды еске түсіру",
    "body": "Зерттеуші оқушылардың күн сайынғы қадам санын есептегіштен жазып алды. Апта соңында сандардың орташа мәнін есептеді.",
    "prompt": "Қай әрекет бастапқы деректі жинауға жатады?",
    "options": [
      {
        "id": "d2",
        "text": "Қадам саны барлық адамға бірдей деп шешу"
      },
      {
        "id": "correct",
        "text": "Күнделікті қадам санын есептегіштен жазып алу"
      },
      {
        "id": "d0",
        "text": "Апталық орташа мәнді есептеу"
      },
      {
        "id": "d1",
        "text": "Орташа мәнді қорытындыда түсіндіру"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Есептегіштен мәндерді тіркеу — жинау. Орташа мәнді есептеу — жиналған деректі өңдеу. Жалпылау үшін бұл мәтінде негіз жоқ."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_9_v1

Revision: 2; status: needs_review; mechanic: evidence-scope-recall
Revision note: Recall asks evidence scope, not another identical method selection.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәлелдің жеткіліктілігі",
    "body": "Бір өсімдіктің бойы әр күні сантиметрмен өлшеніп, журналға жазылды. Бір аптада ол 2 см өсті. Журналда басқа өсімдік туралы мәлімет жоқ.",
    "prompt": "Қай тұжырым мәтінге сәйкес?",
    "options": [
      {
        "id": "d2",
        "text": "Өлшеу жүргізілмеген"
      },
      {
        "id": "correct",
        "text": "Бақыланған өсімдік бір аптада 2 см өскен"
      },
      {
        "id": "d0",
        "text": "Барлық өсімдік аптасына 2 см өседі"
      },
      {
        "id": "d1",
        "text": "Өсімдіктің өсуіне тек жарық әсер етті"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Өлшеулер бір өсімдікке қатысты. Басқа өсімдіктер, себептер және тұрақты өсу жылдамдығы зерттелмеген. Сондықтан тек сол өсімдіктің тіркелген өзгерісі дәлелденеді."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_10_v1

Revision: 2; status: needs_review; mechanic: cross-text-design-challenge
Revision note: Challenge integrates two reports, repeated-task confound, baseline mismatch and a justified improved method.

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: challenge / timed_application; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Екі есепті салыстыру",
    "body": "А тобының 10 оқушысы алдымен А әдісімен, бір аптадан соң сол тапсырмалармен Б әдісін қолданып жаттықты. Орташа дұрыс жауап 6-дан 8-ге артты. Басқа сыныптағы 10 оқушы тек Б әдісімен жұмыс істеп, орташа 7 дұрыс жауап берді. Екі сыныптың бастапқы нәтижелері салыстырылмаған.",
    "prompt": "«Б әдісі барлық оқушы үшін А әдісінен тиімді» деген қорытындыны бағалаудың ең негізді нұсқасы қайсы?",
    "options": [
      {
        "id": "d2",
        "text": "Екі шектеу бар, сондықтан екі сыныпқа да Б әдісін қолданып, жаңа бірдей тапсырмалар беру керек; соңғы нәтижелердің орташа мәні А мен Б әдістерінің айырмасын көрсетеді"
      },
      {
        "id": "correct",
        "text": "Бірінші топтағы өсу қайталау әсерімен араласқан; екінші топтың бастапқы деңгейі белгісіз. Әдіс әсерін бөлу үшін бастапқы деңгейлері салыстырмалы топтарға әртүрлі әдіс беріп, жаңа бірдей бағалау тапсырмаларын қолдану керек"
      },
      {
        "id": "d0",
        "text": "Екі сыныптың бастапқы деңгейі белгісіз, бірақ бірінші топ өзімен салыстырылғандықтан 6-дан 8-ге өсу әдіс әсерін дәлелдейді; сол тапсырмаларды үшінші сыныпқа беру қорытындыны бекітеді"
      },
      {
        "id": "d1",
        "text": "Бірінші топта қайталау әсері болуы мүмкін, сондықтан тек екінші сыныптың 7 нәтижесін бірінші топтың 6 нәтижесімен салыстыру жеткілікті; бастапқы деңгейді қайта тексерудің қажеті жоқ"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бірінші салыстыруда әдіспен бірге уақыт және таныс тапсырманы қайталау өзгерген. Екінші сыныпта бастапқы деңгей жоқ, сондықтан 8 бен 7-ні әдіс әсері деп салыстыруға болмайды. Дұрыс нұсқа екі шектеуді де ескеріп, әдісті басқа факторлардан ажырататын жоспар ұсынады; бүкіл оқушыларға тарату бәрібір қосымша дәлелді қажет етеді."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_1_v1

Revision: 2; status: needs_review; mechanic: method-result-lesson
Revision note: Teaches method/result distinction with time/place scope.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: learn / read; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы: өлшеу және нәтиже",
    "body": "Бақылаушы дүйсенбіде сағат 08:00-де бір ауладағы термометрді оқып, журналға жазды: 6°C. Әдіс — термометрді белгілі орында, белгілі уақытта оқу және тіркеу. 6°C — нәтиже. Осы бір өлшеу басқа уақыттың ауа райын немесе ұзақ мерзімді климатты сипаттамайды."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_6_2_v1

Revision: 2; status: needs_review; mechanic: time-scale-worked
Revision note: Worked comparison explains main idea rather than repeating definition.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: learn / main_idea; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы мен климат",
    "body": "Бір күндік есепте 5 мм жаңбыр тіркелді. Көпжылдық есепте сол айдағы жауынның орташа мөлшері берілген. Бірінші есеп нақты күнді, екіншісі ұзақ мерзімді сипаттаманы көрсетеді.\nНегізгі ой: уақыт ауқымы қорытындының ауқымын анықтайды. Бір күнгі жаңбырдан аймақтың климаты түгел өзгерді деуге болмайды."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_6_3_v1

Revision: 2; status: needs_review; mechanic: method-not-result
Revision note: Fixes cf_pilot_6_3_v1: explicit instrument/time action is keyed; measured values are a distractor.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Температураны жинау әдісі",
    "body": "Оқушылар мектеп ауласындағы бір термометрді күн сайын сағат 08:00-де оқып, көрсеткішін күнделікке жазды. Дүйсенбіде 6°C, сейсенбіде 8°C тіркелді. Кейін екі күн салыстырылды.",
    "prompt": "Температура дерегін жинау әдісі қандай?",
    "options": [
      {
        "id": "correct",
        "text": "Бір термометрді күн сайын сағат 08:00-де оқып, көрсеткішін тіркеу"
      },
      {
        "id": "d0",
        "text": "Дүйсенбіде 6°C, сейсенбіде 8°C болуы"
      },
      {
        "id": "d1",
        "text": "Екі күн арасындағы 2°C айырманы есептеу"
      },
      {
        "id": "d2",
        "text": "Бүкіл аптаның жылы болғанын жариялау"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Термометрді бір уақытта оқу және жазу — әдіс. 6°C пен 8°C — өлшенген нәтиже; айырманы есептеу — кейінгі талдау. Бүкіл апта туралы дерек жоқ."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_4_v1

Revision: 2; status: needs_review; mechanic: purpose
Revision note: Separates purpose, schedule/method and unsupported climate inference.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Жел күнделігі не үшін?",
    "body": "Топ жел бағытының апта ішінде өзгеретінін тексеру үшін күнделік ашты. Күн сайын бір жерде, сағат 09:00-де бағыт белгіленді. Жазбалар апта соңында салыстырылды.",
    "prompt": "Бақылаудың мақсаты қандай?",
    "options": [
      {
        "id": "d1",
        "text": "Күнделікті сағат 09:00-де толтыру"
      },
      {
        "id": "d2",
        "text": "Аймақтың көпжылдық климатын анықтау"
      },
      {
        "id": "correct",
        "text": "Жел бағытының апта ішіндегі өзгерісін тексеру"
      },
      {
        "id": "d0",
        "text": "Жел жылдамдығын метр/секундпен өлшеу"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Мақсат алғашқы сөйлемде берілген. 09:00-де жазу — әдіс; жылдамдық өлшенбеген, көпжылдық дерек те жоқ."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_5_v1

Revision: 2; status: needs_review; mechanic: bounded-conclusion
Revision note: Corrected original limitation-only key to an actual supported measurement conclusion.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: apply / author_logic; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Жауын кестесінің шегі",
    "body": "Үш күннің жауын мөлшері 2 мм, 0 мм, 5 мм. Осы үш күннен басқа жазба жоқ.",
    "prompt": "Кесте қандай қорытындыны қолдайды?",
    "options": [
      {
        "id": "d2",
        "text": "Келесі күні міндетті түрде 5 мм жауын болады"
      },
      {
        "id": "correct",
        "text": "Осы үш күнде жалпы 7 мм жауын тіркелген"
      },
      {
        "id": "d0",
        "text": "Айдың барлық күнінде орташа 7 мм жауын болған"
      },
      {
        "id": "d1",
        "text": "Екінші күні бүкіл өңірде жауын болмаған"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "2 + 0 + 5 = 7 мм — үш тіркелген күннің қосындысы. Бір орынның дерегі бүкіл өңірге, үш күн айға немесе болашаққа автоматты түрде таралмайды."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_6_v1

Revision: 2; status: needs_review; mechanic: controlled-method-transfer
Revision note: Transfer selects method by controlling time instead of parroting reported result.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Екі орынның температурасын салыстыру",
    "body": "Аула мен көлеңкенің температурасын салыстыру жоспары қажет. Топта бірдей екі термометр бар. Күннің әр уақытында температура өзгеруі мүмкін.",
    "prompt": "Орын айырмасын салыстыруға ең сәйкес әдіс қайсы?",
    "options": [
      {
        "id": "d2",
        "text": "Оқушылардың қай жерді жақсы көретінін сұрау"
      },
      {
        "id": "correct",
        "text": "Екі термометрді аула мен көлеңкеде бір уақытта оқып, орын мен уақытты белгілеу"
      },
      {
        "id": "d0",
        "text": "Ауланы таңертең, көлеңкені түсте өлшеу"
      },
      {
        "id": "d1",
        "text": "Бір термометрді аулада оқып, оны екі орынның нәтижесі деп жазу"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бір уақытта өлшеу уақыттың өзгерісін орын айырмасымен араластырмауға көмектеседі. Әр орынның нақты көрсеткіші керек; ұнату температураның өлшемі емес."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_7_v1

Revision: 2; status: needs_review; mechanic: scope-transfer
Revision note: Transfer applies sampling-time limitations to photographs.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Бұлт туралы жаңа есеп",
    "body": "Топ аспанды бір жерден күн сайын сағат 10:00-де суретке түсірді. Суреттерде бұлт үлесі азайған. Автор: «Күні бойы бұлт азайды» деп қорытынды жасады.",
    "prompt": "Қай түзету мәтіндегі дәлелге сай?",
    "options": [
      {
        "id": "d0",
        "text": "Суреттерді түнгі ауа райына да қолдану"
      },
      {
        "id": "d1",
        "text": "Бұлт азайғандықтан жауын ешқашан жаумайды деу"
      },
      {
        "id": "d2",
        "text": "Ешқандай бұлт бақыланбады деу"
      },
      {
        "id": "correct",
        "text": "Тек әр күнгі сағат 10:00-дегі суреттерде бұлт үлесі азайғанын айту"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Әдіс күніне бір мезетті ғана қамтиды. Күннің қалған уақыттары түсірілмеген. Дерек 10:00-дегі өзгерісті қолдайды, бүкіл күнді емес."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_8_v1

Revision: 2; status: needs_review; mechanic: scope-recall
Revision note: Recall reverses task: identify unsupported generalization, not copied quotation.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Бақылау шекарасын еске түсіру",
    "body": "Бір аулада бүгін сағат 08:00-де температура 4°C болды.",
    "prompt": "Қай тұжырымға қосымша дерек керек?",
    "options": [
      {
        "id": "d0",
        "text": "Өлшеу бір аулада жүргізілген"
      },
      {
        "id": "d1",
        "text": "Өлшеу бүгін сағат 08:00-ге қатысты"
      },
      {
        "id": "d2",
        "text": "Тіркелген көрсеткіш 4°C болған"
      },
      {
        "id": "correct",
        "text": "Бүкіл қалада күні бойы температура 4°C болды"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Бір орын мен бір уақыттың мәні қаладағы барлық орынға және бүкіл күнге жеткіліксіз. Басқа үш нұсқа мәтінде тікелей көрсетілген."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_9_v1

Revision: 2; status: needs_review; mechanic: method-not-result-recall
Revision note: Fixes cf_pilot_6_9_v1: measurement method replaces result key with explicit rationale.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Желді өлшеу әдісі",
    "body": "Оқушылар бір алаңда анемометрмен жел жылдамдығын таңертең және түсте өлшеп, әр көрсеткіштің уақытын кестеге енгізді. Таңертең 3 м/с, түсте 5 м/с тіркелді.",
    "prompt": "Дерек жинау әдісін таңда.",
    "options": [
      {
        "id": "d1",
        "text": "Жылдамдық айырмасының 2 м/с болуы"
      },
      {
        "id": "d2",
        "text": "Жел бағытының солтүстік болуы"
      },
      {
        "id": "correct",
        "text": "Анемометрмен екі уақытта өлшеп, көрсеткіш пен уақытты кестеге тіркеу"
      },
      {
        "id": "d0",
        "text": "Таңертең 3 м/с, түсте 5 м/с болуы"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Анемометрді пайдаланып, уақытпен бірге тіркеу — әдіс. 3 және 5 м/с — нәтижелер; 2 м/с — есептелген айырма. Жел бағыты мәтінде берілмеген."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_10_v1

Revision: 2; status: needs_review; mechanic: sampling-design-challenge
Revision note: Challenge integrates missing data, time confound, overgeneralization and improved sampling method.

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: challenge / timed_application; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Екі журналды бағалау",
    "body": "А журналы бір ауладағы температураны 7 күн бойы сағат 08:00-де өлшеген, бірақ екі салқын күннің жазбасы жоғалған. Б журналы басқа аулада сол аптада сағат 14:00-де толық өлшеу жүргізген. Б журналының орташа температурасы жоғары. Автор мұны «Б ауласы әрқашан жылырақ» деп түсіндірді.",
    "prompt": "Қорытындыны тексерудің ең негізді жоспары қайсы?",
    "options": [
      {
        "id": "d2",
        "text": "Екі журналда да бар күндерді ғана алып салыстыру; күндер бірдей болса, 08:00 және 14:00 өлшеулерінің айырмасын аулалардың тұрақты айырмасы деп қабылдауға болады"
      },
      {
        "id": "correct",
        "text": "Екі аулада бірдей уақытта толық күндер жиынын өлшеп салыстыру; қазіргі айырманы уақыт пен жоғалған жазбалардан ажыратпай, «әрқашан» деп айтуға болмайды"
      },
      {
        "id": "d0",
        "text": "Екі журналды тең ұзындыққа келтіру үшін А-дағы жоқ күндерді 0°C деп толтыру; толық апталық орташа мәндерді салыстырған соң өлшеу уақытын бөлек ескерудің қажеті жоқ"
      },
      {
        "id": "d1",
        "text": "Б журналы толық болғандықтан оны негізгі дәлел деп қабылдап, А-дағы қалған күндердің орташа мәнімен салыстыру; толық журнал өлшеу уақытының айырмасын өтейді"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Өлшеу уақыты 08:00 және 14:00 болып өзгереді, ал А-да салқын күндер жетіспейді. Екі фактор салыстыруға кедергі жасайды. Бірдей уақыттағы толық салыстыру аулалардың айырмасын тексеруге көмектеседі; бір аптадан «әрқашан» деген қорытынды бәрібір шықпайды. Жоқ мәндерді 0°C деп қою ойдан дерек қосады."
  }
}
```

Validation errors: none
Warnings: Answer semantics require manual verification; Automatic validation does not establish educational quality or language quality
