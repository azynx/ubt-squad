# Content Factory pilot review packet

All 60 units are private needs_review drafts. No editorial approval or publication is implied. Automated answer checks do not establish language/pedagogical quality.

## cf_pilot_1_1_v1

Skill: math@2026/skill/topic_01_reasoning; action: learn / concept; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.\nМысал: sqrt(36) = 6."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_2_v1

Skill: math@2026/skill/topic_01_reasoning; action: learn / worked_example; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.\nМысал: sqrt(25)+sqrt(9) = 8."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_3_v1

Skill: math@2026/skill/topic_01_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Өрнектің мәнін тап: √(49).",
    "options": [
      {
        "id": "d1",
        "text": "6"
      },
      {
        "id": "correct",
        "text": "7"
      },
      {
        "id": "d0",
        "text": "8"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(49) = 7. Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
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

Skill: math@2026/skill/topic_01_reasoning; action: apply / variation; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Өрнектің мәнін тап: √(81)-√(16).",
    "options": [
      {
        "id": "correct",
        "text": "5"
      },
      {
        "id": "d0",
        "text": "6"
      },
      {
        "id": "d1",
        "text": "4"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(81)-sqrt(16) = 5. Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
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

Skill: math@2026/skill/topic_01_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Өрнектің мәнін тап: √(100)/√(4).",
    "options": [
      {
        "id": "d0",
        "text": "6"
      },
      {
        "id": "d1",
        "text": "4"
      },
      {
        "id": "correct",
        "text": "5"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(100)/sqrt(4) = 5. Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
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

Skill: math@2026/skill/topic_01_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Екі квадраттың аудандары 64 және 36 см². Екі қабырғаның ұзындықтарының қосындысын тап.",
    "options": [
      {
        "id": "d1",
        "text": "13"
      },
      {
        "id": "correct",
        "text": "14"
      },
      {
        "id": "d0",
        "text": "15"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(64)+sqrt(36) = 14. Қырының ұзындығын табу үшін квадраттың ауданынан түбір ал.",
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

Skill: math@2026/skill/topic_01_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Квадраттардың аудандары 121 және 9 см². Қабырғаларының айырмасын тап.",
    "options": [
      {
        "id": "correct",
        "text": "8"
      },
      {
        "id": "d0",
        "text": "9"
      },
      {
        "id": "d1",
        "text": "7"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(121)-sqrt(9) = 8. Қырының ұзындығын табу үшін квадраттың ауданынан түбір ал.",
    "evidenceReference": "sqrt(121)-sqrt(9)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(121)-sqrt(9)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_8_v1

Skill: math@2026/skill/topic_01_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Өрнектің мәнін тап: √(144).",
    "options": [
      {
        "id": "d0",
        "text": "13"
      },
      {
        "id": "d1",
        "text": "11"
      },
      {
        "id": "correct",
        "text": "12"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(144) = 12. Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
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

Skill: math@2026/skill/topic_01_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Өрнектің мәнін тап: √(196)+√(4).",
    "options": [
      {
        "id": "d1",
        "text": "15"
      },
      {
        "id": "correct",
        "text": "16"
      },
      {
        "id": "d0",
        "text": "17"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "sqrt(196)+sqrt(4) = 16. Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "evidenceReference": "sqrt(196)+sqrt(4)"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "sqrt(196)+sqrt(4)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_1_10_v1

Skill: math@2026/skill/topic_01_reasoning; action: challenge / exam_mix; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Квадрат түбірмен есептеу",
    "body": "Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "prompt": "Өрнектің мәнін тап: (√(225)-√(81))^2.",
    "options": [
      {
        "id": "correct",
        "text": "36"
      },
      {
        "id": "d0",
        "text": "37"
      },
      {
        "id": "d1",
        "text": "35"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "(sqrt(225)-sqrt(81))^2 = 36. Квадрат түбірдің мәні теріс емес. √a — квадраты a болатын теріс емес сан. Қосу мен азайтуды түбірлерді бөлек есептегеннен кейін орында.",
    "evidenceReference": "(sqrt(225)-sqrt(81))^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "(sqrt(225)-sqrt(81))^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_1_v1

Skill: math@2026/skill/topic_02_reasoning; action: learn / concept; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.\nМысал: 2^3 = 8."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_2_v1

Skill: math@2026/skill/topic_02_reasoning; action: learn / worked_example; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.\nМысал: 3^2*3^3 = 243."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_3_v1

Skill: math@2026/skill/topic_02_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "Өрнектің мәнін тап: 2^5.",
    "options": [
      {
        "id": "d1",
        "text": "31"
      },
      {
        "id": "correct",
        "text": "32"
      },
      {
        "id": "d0",
        "text": "33"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "2^5 = 32. aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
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

Skill: math@2026/skill/topic_02_reasoning; action: apply / variation; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "Өрнектің мәнін тап: 5^3/5^2.",
    "options": [
      {
        "id": "correct",
        "text": "5"
      },
      {
        "id": "d0",
        "text": "6"
      },
      {
        "id": "d1",
        "text": "4"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "5^3/5^2 = 5. aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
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

Skill: math@2026/skill/topic_02_reasoning; action: apply / solve; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "Өрнектің мәнін тап: (2^3)^2.",
    "options": [
      {
        "id": "d0",
        "text": "65"
      },
      {
        "id": "d1",
        "text": "63"
      },
      {
        "id": "correct",
        "text": "64"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "(2^3)^2 = 64. aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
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

Skill: math@2026/skill/topic_02_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "4 қатарда 4 қораптан, әр қорапта 2 қатарда 2 бөлшектен бар. Барлық бөлшек саны қанша?",
    "options": [
      {
        "id": "d1",
        "text": "63"
      },
      {
        "id": "correct",
        "text": "64"
      },
      {
        "id": "d0",
        "text": "65"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "4^2*2^2 = 64. Бірдей негіздерді көбейткенде дәреже көрсеткіштері қосылады.",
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

Skill: math@2026/skill/topic_02_reasoning; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "81 затты әрқайсысына 9 заттан орналастыр. Топтар санын тап.",
    "options": [
      {
        "id": "correct",
        "text": "9"
      },
      {
        "id": "d0",
        "text": "10"
      },
      {
        "id": "d1",
        "text": "8"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "3^4/3^2 = 9. Бірдей негіздерді көбейткенде дәреже көрсеткіштері қосылады.",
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

Skill: math@2026/skill/topic_02_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "Өрнектің мәнін тап: 7^2.",
    "options": [
      {
        "id": "d0",
        "text": "50"
      },
      {
        "id": "d1",
        "text": "48"
      },
      {
        "id": "correct",
        "text": "49"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "7^2 = 49. aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "evidenceReference": "7^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "7^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_9_v1

Skill: math@2026/skill/topic_02_reasoning; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "Өрнектің мәнін тап: (5^2)^2.",
    "options": [
      {
        "id": "d1",
        "text": "624"
      },
      {
        "id": "correct",
        "text": "625"
      },
      {
        "id": "d0",
        "text": "626"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "(5^2)^2 = 625. aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "evidenceReference": "(5^2)^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "(5^2)^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_2_10_v1

Skill: math@2026/skill/topic_02_reasoning; action: challenge / exam_mix; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Дәрежелердің қасиеттері",
    "body": "aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "prompt": "Өрнектің мәнін тап: (2^4·2^3)/2^2.",
    "options": [
      {
        "id": "correct",
        "text": "32"
      },
      {
        "id": "d0",
        "text": "33"
      },
      {
        "id": "d1",
        "text": "31"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "(2^4*2^3)/2^2 = 32. aⁿ — a санын n рет көбейту. Бірдей негіздер үшін aᵐ · aⁿ = aᵐ⁺ⁿ; a ≠ 0 болғанда aᵐ / aⁿ = aᵐ⁻ⁿ. (aᵐ)ⁿ = aᵐⁿ.",
    "evidenceReference": "(2^4*2^3)/2^2"
  },
  "answerModel": {
    "kind": "numeric",
    "expression": "(2^4*2^3)/2^2"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_1_v1

Skill: cs@2026/skill/loops; action: learn / predict_output; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.\nБерілген мысалдың нәтижесі: 6.",
    "code": "total = 0\nfor n in [1, 2, 3]:\n    total += n * 1\nprint(total)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_2_v1

Skill: cs@2026/skill/loops; action: learn / trace; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.\nБерілген мысалдың нәтижесі: 9.",
    "code": "total = 0\nfor n in [2, 3, 4]:\n    total += n * 1\nprint(total)"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_3_3_v1

Skill: cs@2026/skill/loops; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [4, 7, 2]:\n    total += n * 1\nprint(total)",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d1",
        "text": "17"
      },
      {
        "id": "correct",
        "text": "13"
      },
      {
        "id": "d0",
        "text": "14"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 4 → 11 → 13. Нәтиже: 13."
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
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_4_v1

Skill: cs@2026/skill/loops; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [3, 5, 8]:\n    total += n * 1\nprint(total)",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "correct",
        "text": "16"
      },
      {
        "id": "d0",
        "text": "17"
      },
      {
        "id": "d1",
        "text": "19"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 3 → 8 → 16. Нәтиже: 16."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      3,
      5,
      8
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_5_v1

Skill: cs@2026/skill/loops; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [6, 1, 4]:\n    total += n * 1\nprint(total)",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d0",
        "text": "12"
      },
      {
        "id": "d1",
        "text": "17"
      },
      {
        "id": "correct",
        "text": "11"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 6 → 7 → 11. Нәтиже: 11."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      6,
      1,
      4
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_6_v1

Skill: cs@2026/skill/loops; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [2, 8, 5]:\n    total += n * 1\nprint(total)",
    "prompt": "Бағдарлама өлшеу деректерін өңдейді. Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d1",
        "text": "17"
      },
      {
        "id": "correct",
        "text": "15"
      },
      {
        "id": "d0",
        "text": "16"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 2 → 10 → 15. Нәтиже: 15."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      2,
      8,
      5
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_7_v1

Skill: cs@2026/skill/loops; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [9, 3, 7]:\n    total += n * 1\nprint(total)",
    "prompt": "Бағдарлама өлшеу деректерін өңдейді. Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "correct",
        "text": "19"
      },
      {
        "id": "d0",
        "text": "20"
      },
      {
        "id": "d1",
        "text": "28"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 9 → 12 → 19. Нәтиже: 19."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      9,
      3,
      7
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_8_v1

Skill: cs@2026/skill/loops; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [5, 2, 6]:\n    total += n * 1\nprint(total)",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d0",
        "text": "14"
      },
      {
        "id": "d1",
        "text": "18"
      },
      {
        "id": "correct",
        "text": "13"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 5 → 7 → 13. Нәтиже: 13."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      5,
      2,
      6
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_9_v1

Skill: cs@2026/skill/loops; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [7, 4, 1]:\n    total += n * 1\nprint(total)",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d1",
        "text": "19"
      },
      {
        "id": "correct",
        "text": "12"
      },
      {
        "id": "d0",
        "text": "13"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 7 → 11 → 12. Нәтиже: 12."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      7,
      4,
      1
    ],
    "operation": "add",
    "factor": 1
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_3_10_v1

Skill: cs@2026/skill/loops; action: challenge / unt_challenge; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Циклдегі жинақтау",
    "body": "Цикл тізімдегі әр мәнді ретімен алады. total += n * k алдыңғы қосындыға n · k мәнін қосады. print цикл аяқталғаннан кейін орындалады.",
    "code": "total = 0\nfor n in [3, 8, 2]:\n    total += n * 2\nprint(total)",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "correct",
        "text": "26"
      },
      {
        "id": "d0",
        "text": "27"
      },
      {
        "id": "d1",
        "text": "29"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Аралық қосынды: 6 → 22 → 26. Нәтиже: 26."
  },
  "answerModel": {
    "kind": "trace",
    "initial": 0,
    "values": [
      3,
      8,
      2
    ],
    "operation": "add",
    "factor": 2
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_1_v1

Skill: cs@2026/skill/lists; action: learn / predict_output; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.\nБерілген мысалдың нәтижесі: 2.",
    "code": "values = [1, 2, 3]\nprint(values[1])"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_2_v1

Skill: cs@2026/skill/lists; action: learn / trace; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.\nБерілген мысалдың нәтижесі: 6.",
    "code": "values = [2, 3, 4]\nprint(values[0] + values[2])"
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_3_v1

Skill: cs@2026/skill/lists; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [4, 7, 2]\nprint(values[1])",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d1",
        "text": "11"
      },
      {
        "id": "correct",
        "text": "7"
      },
      {
        "id": "d0",
        "text": "8"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 1; мәндер: 7 = 7."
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
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_4_4_v1

Skill: cs@2026/skill/lists; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [3, 5, 8]\nprint(values[0] + values[2])",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "correct",
        "text": "11"
      },
      {
        "id": "d0",
        "text": "12"
      },
      {
        "id": "d1",
        "text": "14"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 0, 2; мәндер: 3 + 8 = 11."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      3,
      5,
      8
    ],
    "indices": [
      0,
      2
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_5_v1

Skill: cs@2026/skill/lists; action: apply / trace; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [6, 1, 4]\nprint(values[1])",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d0",
        "text": "2"
      },
      {
        "id": "d1",
        "text": "7"
      },
      {
        "id": "correct",
        "text": "1"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 1; мәндер: 1 = 1."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      6,
      1,
      4
    ],
    "indices": [
      1
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality; Numeric/template near-duplicate requires review

## cf_pilot_4_6_v1

Skill: cs@2026/skill/lists; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [2, 8, 5]\nprint(values[0] + values[2])",
    "prompt": "Бағдарлама өлшеу деректерін өңдейді. Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d1",
        "text": "9"
      },
      {
        "id": "correct",
        "text": "7"
      },
      {
        "id": "d0",
        "text": "8"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 0, 2; мәндер: 2 + 5 = 7."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      2,
      8,
      5
    ],
    "indices": [
      0,
      2
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_7_v1

Skill: cs@2026/skill/lists; action: transfer / transfer; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [9, 3, 7]\nprint(values[1])",
    "prompt": "Бағдарлама өлшеу деректерін өңдейді. Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "correct",
        "text": "3"
      },
      {
        "id": "d0",
        "text": "4"
      },
      {
        "id": "d1",
        "text": "12"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 1; мәндер: 3 = 3."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      9,
      3,
      7
    ],
    "indices": [
      1
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_8_v1

Skill: cs@2026/skill/lists; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [5, 2, 6]\nprint(values[0] + values[2])",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d0",
        "text": "12"
      },
      {
        "id": "d1",
        "text": "16"
      },
      {
        "id": "correct",
        "text": "11"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 0, 2; мәндер: 5 + 6 = 11."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      5,
      2,
      6
    ],
    "indices": [
      0,
      2
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_9_v1

Skill: cs@2026/skill/lists; action: recall / recall; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [7, 4, 1]\nprint(values[1])",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "d1",
        "text": "11"
      },
      {
        "id": "correct",
        "text": "4"
      },
      {
        "id": "d0",
        "text": "5"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 1; мәндер: 4 = 4."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      7,
      4,
      1
    ],
    "indices": [
      1
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_4_10_v1

Skill: cs@2026/skill/lists; action: challenge / unt_challenge; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Тізімдегі индекстер",
    "body": "Python тізімінің бірінші элементінің индексі 0. values[1] — екінші элемент. Индекс пен элементтің мәнін шатастырма.",
    "code": "values = [3, 8, 2]\nprint(values[2] + values[0] + values[1])",
    "prompt": "Экранға қандай мән шығарылады?",
    "options": [
      {
        "id": "correct",
        "text": "13"
      },
      {
        "id": "d0",
        "text": "14"
      },
      {
        "id": "d1",
        "text": "16"
      }
    ],
    "correctAnswerIds": [
      "correct"
    ],
    "feedback": "Индекстер: 2, 0, 1; мәндер: 2 + 3 + 8 = 13."
  },
  "answerModel": {
    "kind": "index",
    "values": [
      3,
      8,
      2
    ],
    "indices": [
      2,
      0,
      1
    ]
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_5_1_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: learn / read; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Оқушылар тәжірибенің нәтижесін түсіндіруді үйренді.\nТәжірибеде жарықтағы өсімдікті бақылау тәсілі көрсетілді.\nҚорытынды жазғанда бақылау дерегіне сүйену керек.",
    "evidenceReference": "Тәжірибеде жарықтағы өсімдікті бақылау тәсілі көрсетілді."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_5_2_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: learn / main_idea; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Зерттеу сұрағы тәжірибенің бағытын анықтайды.\nТоп су шығынын азайту жолын тексерді.\nОлар екі күндегі өлшеулерді салыстырды.",
    "evidenceReference": "Топ су шығынын азайту жолын тексерді."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_5_3_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Сынып кітап оқу уақытын зерттеді.\nОн оқушы күн сайын оқуға кеткен уақытты жазды.\nТоп күнделік деректерін салыстырды.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Сынып кітап оқу уақытын зерттеді."
      },
      {
        "id": "s1",
        "text": "Он оқушы күн сайын оқуға кеткен уақытты жазды."
      },
      {
        "id": "s2",
        "text": "Топ күнделік деректерін салыстырды."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Он оқушы күн сайын оқуға кеткен уақытты жазды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Он оқушы күн сайын оқуға кеткен уақытты жазды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Он оқушы күн сайын оқуға кеткен уақытты жазды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_4_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Оқушылар тұқым өсуін бақылау үшін тәжірибе жасады.\nЕкі ыдысқа бірдей тұқым салынды.\nБір ыдыс жарыққа, екіншісі көлеңкеге қойылды.",
    "prompt": "Бақылаудың мақсатын көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Оқушылар тұқым өсуін бақылау үшін тәжірибе жасады."
      },
      {
        "id": "s1",
        "text": "Екі ыдысқа бірдей тұқым салынды."
      },
      {
        "id": "s2",
        "text": "Бір ыдыс жарыққа, екіншісі көлеңкеге қойылды."
      }
    ],
    "correctAnswerIds": [
      "s0"
    ],
    "feedback": "Мәтіндік дәлел: «Оқушылар тұқым өсуін бақылау үшін тәжірибе жасады.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Оқушылар тұқым өсуін бақылау үшін тәжірибе жасады."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Оқушылар тұқым өсуін бақылау үшін тәжірибе жасады."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_5_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: apply / author_logic; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Топ суды үнемдеу жобасын тексерді.\nАлғашқы күні 12 литр, келесі күні 8 литр жұмсалды.\nЕсепте су шығыны 4 литрге азайғаны жазылды.",
    "prompt": "Өлшеулерге сүйенген қорытындыны таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Топ суды үнемдеу жобасын тексерді."
      },
      {
        "id": "s1",
        "text": "Алғашқы күні 12 литр, келесі күні 8 литр жұмсалды."
      },
      {
        "id": "s2",
        "text": "Есепте су шығыны 4 литрге азайғаны жазылды."
      }
    ],
    "correctAnswerIds": [
      "s2"
    ],
    "feedback": "Мәтіндік дәлел: «Есепте су шығыны 4 литрге азайғаны жазылды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Есепте су шығыны 4 литрге азайғаны жазылды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Есепте су шығыны 4 литрге азайғаны жазылды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_6_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Мектеп дыбыстың таралуын салыстырды.\nБірдей дыбыс екі бөлмеде өлшенді.\nӨлшеулердегі айырма кестеге түсірілді.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Мектеп дыбыстың таралуын салыстырды."
      },
      {
        "id": "s1",
        "text": "Бірдей дыбыс екі бөлмеде өлшенді."
      },
      {
        "id": "s2",
        "text": "Өлшеулердегі айырма кестеге түсірілді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Бірдей дыбыс екі бөлмеде өлшенді.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Бірдей дыбыс екі бөлмеде өлшенді."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Бірдей дыбыс екі бөлмеде өлшенді."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_7_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Оқушылар қағазды қайта пайдаланудың әсерін зерттеді.\nБір аптада 30 парақ, келесі аптада 18 парақ пайдаланылды.\nЖоба есебінде 12 парақ үнемделгені көрсетілді.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Оқушылар қағазды қайта пайдаланудың әсерін зерттеді."
      },
      {
        "id": "s1",
        "text": "Бір аптада 30 парақ, келесі аптада 18 парақ пайдаланылды."
      },
      {
        "id": "s2",
        "text": "Жоба есебінде 12 парақ үнемделгені көрсетілді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Бір аптада 30 парақ, келесі аптада 18 парақ пайдаланылды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Бір аптада 30 парақ, келесі аптада 18 парақ пайдаланылды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Бір аптада 30 парақ, келесі аптада 18 парақ пайдаланылды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_8_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Зерттеушілер сұраққа жауап беру үшін дерек жинайды.\nДерек бақылау немесе өлшеу арқылы алынады.\nҚорытынды сол дерекке сүйенеді.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Зерттеушілер сұраққа жауап беру үшін дерек жинайды."
      },
      {
        "id": "s1",
        "text": "Дерек бақылау немесе өлшеу арқылы алынады."
      },
      {
        "id": "s2",
        "text": "Қорытынды сол дерекке сүйенеді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Дерек бақылау немесе өлшеу арқылы алынады.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Дерек бақылау немесе өлшеу арқылы алынады."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Дерек бақылау немесе өлшеу арқылы алынады."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_9_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Оқушылар өсімдіктің бойын салыстырды.\nӘр күні бойы сантиметрмен өлшенді.\nӨлшеу нәтижелері журналға жазылды.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Оқушылар өсімдіктің бойын салыстырды."
      },
      {
        "id": "s1",
        "text": "Әр күні бойы сантиметрмен өлшенді."
      },
      {
        "id": "s2",
        "text": "Өлшеу нәтижелері журналға жазылды."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Әр күні бойы сантиметрмен өлшенді.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Әр күні бойы сантиметрмен өлшенді."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Әр күні бойы сантиметрмен өлшенді."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_5_10_v1

Skill: reading_literacy@2026/skill/topic_07_reasoning; action: challenge / timed_application; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Ғылыми мәтіндегі дәлел",
    "body": "Топ оқу әдісін салыстыру үшін екі жаттығуды қолданды.\nӘр жаттығудан кейін орындалған тапсырмалар саны жазылды.\nЕсепте тек бір топтың нәтижесі бар, сондықтан барлық оқушыға ортақ қорытынды жасауға болмайды.",
    "prompt": "Қорытындының шектеуін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Топ оқу әдісін салыстыру үшін екі жаттығуды қолданды."
      },
      {
        "id": "s1",
        "text": "Әр жаттығудан кейін орындалған тапсырмалар саны жазылды."
      },
      {
        "id": "s2",
        "text": "Есепте тек бір топтың нәтижесі бар, сондықтан барлық оқушыға ортақ қорытынды жасауға болмайды."
      }
    ],
    "correctAnswerIds": [
      "s2"
    ],
    "feedback": "Мәтіндік дәлел: «Есепте тек бір топтың нәтижесі бар, сондықтан барлық оқушыға ортақ қорытынды жасауға болмайды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Есепте тек бір топтың нәтижесі бар, сондықтан барлық оқушыға ортақ қорытынды жасауға болмайды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Есепте тек бір топтың нәтижесі бар, сондықтан барлық оқушыға ортақ қорытынды жасауға болмайды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_1_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: learn / read; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Мәтін ауа райын бақылаудың маңызын түсіндіреді.\nТемпература белгілі уақытта өлшенеді.\nБір күннің дерегі бүкіл климатты сипаттамайды.",
    "evidenceReference": "Температура белгілі уақытта өлшенеді."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_6_2_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: learn / main_idea; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Ауа райы қысқа уақыттағы жағдайды сипаттайды.\nКлиматты сипаттау үшін ұзақ уақыт деректері қажет.\nСондықтан бір күндік жаңбырдан климат туралы қорытынды шықпайды.",
    "evidenceReference": "Климатты сипаттау үшін ұзақ уақыт деректері қажет."
  }
}
```

Validation errors: none
Warnings: Automatic validation does not establish educational quality or language quality

## cf_pilot_6_3_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Оқушылар таңертеңгі температураны жазды.\nДүйсенбіде 6°C, сейсенбіде 8°C болды.\nБұл тек екі күндегі бақылау нәтижесі.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Оқушылар таңертеңгі температураны жазды."
      },
      {
        "id": "s1",
        "text": "Дүйсенбіде 6°C, сейсенбіде 8°C болды."
      },
      {
        "id": "s2",
        "text": "Бұл тек екі күндегі бақылау нәтижесі."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Дүйсенбіде 6°C, сейсенбіде 8°C болды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Дүйсенбіде 6°C, сейсенбіде 8°C болды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Дүйсенбіде 6°C, сейсенбіде 8°C болды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_4_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: apply / evidence; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Топ желдің бағытын бақылау үшін күнделік ашты.\nБағыт күн сайын бір уақытта белгіленді.\nЖазбалар апта соңында салыстырылды.",
    "prompt": "Бақылаудың мақсатын көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Топ желдің бағытын бақылау үшін күнделік ашты."
      },
      {
        "id": "s1",
        "text": "Бағыт күн сайын бір уақытта белгіленді."
      },
      {
        "id": "s2",
        "text": "Жазбалар апта соңында салыстырылды."
      }
    ],
    "correctAnswerIds": [
      "s0"
    ],
    "feedback": "Мәтіндік дәлел: «Топ желдің бағытын бақылау үшін күнделік ашты.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Топ желдің бағытын бақылау үшін күнделік ашты."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Топ желдің бағытын бақылау үшін күнделік ашты."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_5_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: apply / author_logic; language: kk; difficulty: easy

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Үш күнде жауын мөлшері өлшенді.\nНәтижелер 2 мм, 0 мм және 5 мм болды.\nЖурналда үш күннің деректері ғана бар.",
    "prompt": "Өлшеулерге сүйенген қорытындыны таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Үш күнде жауын мөлшері өлшенді."
      },
      {
        "id": "s1",
        "text": "Нәтижелер 2 мм, 0 мм және 5 мм болды."
      },
      {
        "id": "s2",
        "text": "Журналда үш күннің деректері ғана бар."
      }
    ],
    "correctAnswerIds": [
      "s2"
    ],
    "feedback": "Мәтіндік дәлел: «Журналда үш күннің деректері ғана бар.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Журналда үш күннің деректері ғана бар."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Журналда үш күннің деректері ғана бар."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_6_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Мектеп ауласындағы және көлеңкедегі температура салыстырылды.\nЕкі құрал бір уақытта оқылды.\nАйырма өлшеу кестесіне енгізілді.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Мектеп ауласындағы және көлеңкедегі температура салыстырылды."
      },
      {
        "id": "s1",
        "text": "Екі құрал бір уақытта оқылды."
      },
      {
        "id": "s2",
        "text": "Айырма өлшеу кестесіне енгізілді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Екі құрал бір уақытта оқылды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Екі құрал бір уақытта оқылды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Екі құрал бір уақытта оқылды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_7_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: transfer / new_text; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Топ бұлттылықты бақылау әдісін таңдады.\nКүн сайын аспан бірдей уақытта суретке түсірілді.\nСуреттер күндер бойынша реттелді.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Топ бұлттылықты бақылау әдісін таңдады."
      },
      {
        "id": "s1",
        "text": "Күн сайын аспан бірдей уақытта суретке түсірілді."
      },
      {
        "id": "s2",
        "text": "Суреттер күндер бойынша реттелді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Күн сайын аспан бірдей уақытта суретке түсірілді.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Күн сайын аспан бірдей уақытта суретке түсірілді."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Күн сайын аспан бірдей уақытта суретке түсірілді."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_8_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Ауа райын сипаттағанда уақыт пен орынды көрсету керек.\nБақылау нәтижесі нақты жағдайға қатысты.\nМәтін бір өлшеуді жалпы ереже деп қабылдамауды ескертеді.",
    "prompt": "Бақылау нәтижесінің қай жағдайға қатысты екенін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Ауа райын сипаттағанда уақыт пен орынды көрсету керек."
      },
      {
        "id": "s1",
        "text": "Бақылау нәтижесі нақты жағдайға қатысты."
      },
      {
        "id": "s2",
        "text": "Мәтін бір өлшеуді жалпы ереже деп қабылдамауды ескертеді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Бақылау нәтижесі нақты жағдайға қатысты.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Бақылау нәтижесі нақты жағдайға қатысты."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Бақылау нәтижесі нақты жағдайға қатысты."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_9_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: recall / timed_application; language: kk; difficulty: medium

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Оқушылар желдің жылдамдығын өлшеді.\nТаңертең 3 м/с, түсте 5 м/с тіркелді.\nКестеде өлшеу уақыты көрсетілді.",
    "prompt": "Дерек жинау немесе бақылау тәсілін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Оқушылар желдің жылдамдығын өлшеді."
      },
      {
        "id": "s1",
        "text": "Таңертең 3 м/с, түсте 5 м/с тіркелді."
      },
      {
        "id": "s2",
        "text": "Кестеде өлшеу уақыты көрсетілді."
      }
    ],
    "correctAnswerIds": [
      "s1"
    ],
    "feedback": "Мәтіндік дәлел: «Таңертең 3 м/с, түсте 5 м/с тіркелді.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Таңертең 3 м/с, түсте 5 м/с тіркелді."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Таңертең 3 м/с, түсте 5 м/с тіркелді."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality

## cf_pilot_6_10_v1

Skill: reading_literacy@2026/skill/topic_05_reasoning; action: challenge / timed_application; language: kk; difficulty: hard

```json
{
  "payload": {
    "title": "Ауа райы туралы мәтінді талдау",
    "body": "Бір аптадағы температура журналға жазылды.\nКейбір күндердің жазбасы жоқ.\nТолық емес журналдан айдың барлық күні туралы нақты қорытынды жасауға болмайды.",
    "prompt": "Қорытындының шектеуін көрсететін сөйлемді таңда.",
    "options": [
      {
        "id": "s0",
        "text": "Бір аптадағы температура журналға жазылды."
      },
      {
        "id": "s1",
        "text": "Кейбір күндердің жазбасы жоқ."
      },
      {
        "id": "s2",
        "text": "Толық емес журналдан айдың барлық күні туралы нақты қорытынды жасауға болмайды."
      }
    ],
    "correctAnswerIds": [
      "s2"
    ],
    "feedback": "Мәтіндік дәлел: «Толық емес журналдан айдың барлық күні туралы нақты қорытынды жасауға болмайды.». Тек осы мәтіндегі дерекке сүйен.",
    "evidenceReference": "Толық емес журналдан айдың барлық күні туралы нақты қорытынды жасауға болмайды."
  },
  "answerModel": {
    "kind": "quote",
    "quotation": "Толық емес журналдан айдың барлық күні туралы нақты қорытынды жасауға болмайды."
  }
}
```

Validation errors: none
Warnings: Text interpretation requires editorial judgment; Automatic validation does not establish educational quality or language quality
