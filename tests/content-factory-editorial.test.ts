import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  pilotDrafts,
  PILOT_REVISED_AT,
} from "../server/contentFactory/pilotDrafts";
import { PILOT_CONTENT } from "../server/contentFactory/pilotContent";
import { publishedUnits } from "../server/contentFactory/provider";
import { validateUnit } from "../server/contentFactory/validation";
import report from "../docs/content-factory/pilot-report.json";

const units = pilotDrafts();
const unit = (pack: number, index: number) =>
  units.find((u) => u.id === `cf_pilot_${pack}_${index}_v1`)!;
const key = (pack: number, index: number) => {
  const u = unit(pack, index);
  assert.equal(u.payload.correctAnswerIds?.length, 1);
  return u.payload.options!.find(
    (o) => o.id === u.payload.correctAnswerIds![0],
  )!.text;
};

test("all 16 Math assessment keys match independent arithmetic, with specific product/quotient feedback", () => {
  // Explicit calculations from each question, independent of the expression parser.
  const roots = [
    7,
    9 - 4,
    10 / 2,
    8 + 6,
    (11 - 3) / 2,
    12,
    14 * 2,
    225 - 15 * (9 - 3),
  ];
  const powers = [
    32,
    125 / 25,
    8 * 8,
    16 * 4,
    81 / 9,
    -7 * -7,
    (25 * 125) / 625,
    64 * 32 + (64 / 16) * 8,
  ];
  for (const [pack, expected] of [
    [1, roots],
    [2, powers],
  ] as const)
    expected.forEach((answer, i) =>
      assert.equal(Number(key(pack, i + 3)), answer, unit(pack, i + 3).id),
    );
  assert.match(unit(2, 6).payload.feedback!, /Негіздер 4 және 2 — әртүрлі/);
  assert.match(unit(2, 6).payload.feedback!, /4² · 2² = \(4 · 2\)²/);
  assert.match(unit(2, 7).payload.feedback!, /4−2/);
  assert.match(unit(2, 7).payload.feedback!, /азайтылады, қосылмайды/);
  assert.match(unit(2, 4).payload.feedback!, /3−2/);
  assert.match(unit(2, 5).payload.feedback!, /3·2/);
  assert.match(unit(1, 7).payload.feedback!, /екі қарама-қарсы жиек/);
  assert.match(unit(2, 8).payload.feedback!, /Жақша болмаса/);
  assert.match(unit(1, 1).payload.body, /екі шешімі/);
  assert.match(unit(1, 2).payload.body, /алмастыруға болмайды/);
  assert.match(unit(2, 1).payload.body, /2 · 3 = 6/);
  assert.match(unit(2, 2).payload.body, /2 \+ 3 = 5/);
});

test("Reading semantic regression keys distinguish method, purpose, result and justified limitations", () => {
  // Reviewed intent/answer contracts, NOT quote-presence validation. These tests prevent
  // the known key regressions; they cannot certify natural-language pedagogical quality.
  const expected: Record<number, string[]> = {
    5: [
      "Оқушылардың күн сайын оқу уақытын күнделікке тіркеуі",
      "Жарық мөлшері тұқымның өсуіне әсер ете ме?",
      "Тіркелген екі күннің шығыны 4 л-ге айырылған",
      "Екі бөлмеде бірдей қуаттағы дыбысты бірдей қашықтықта және уақытта өлшеу",
      "Сабақ санының өзгеруі де шығынға әсер етуі мүмкін екенін елемеген",
      "Күнделікті қадам санын есептегіштен жазып алу",
      "Бақыланған өсімдік бір аптада 2 см өскен",
    ],
    6: [
      "Бір термометрді күн сайын сағат 08:00-де оқып, көрсеткішін тіркеу",
      "Жел бағытының апта ішіндегі өзгерісін тексеру",
      "Осы үш күнде жалпы 7 мм жауын тіркелген",
      "Екі термометрді аула мен көлеңкеде бір уақытта оқып, орын мен уақытты белгілеу",
      "Тек әр күнгі сағат 10:00-дегі суреттерде бұлт үлесі азайғанын айту",
      "Бүкіл қалада күні бойы температура 4°C болды",
      "Анемометрмен екі уақытта өлшеп, көрсеткіш пен уақытты кестеге тіркеу",
    ],
  };
  for (const pack of [5, 6]) {
    expected[pack].forEach((answer, i) =>
      assert.equal(key(pack, i + 3), answer, unit(pack, i + 3).id),
    );
    for (let i = 3; i <= 10; i++) {
      const u = unit(pack, i);
      assert.equal(u.answerModel, undefined);
      assert.ok(
        validateUnit(u, units, PILOT_REVISED_AT).warnings.includes(
          "Answer semantics require manual verification",
        ),
      );
    }
    assert.match(unit(pack, 1).payload.body, /әдіс|Әдіс/);
    assert.match(unit(pack, 1).payload.body, /нәтиже/);
  }
  // Real values remain visible as distractors; selecting them must fail these contracts.
  assert.notEqual(key(6, 3), "Дүйсенбіде 6°C, сейсенбіде 8°C болуы");
  assert.notEqual(key(6, 9), "Таңертең 3 м/с, түсте 5 м/с болуы");
  assert.match(key(5, 10), /қайталау әсерімен/);
  assert.match(key(5, 10), /бастапқы деңгейі белгісіз/);
  assert.match(key(5, 10), /жаңа бірдей бағалау/);
  assert.match(key(6, 10), /бірдей уақытта толық күндер/);
  assert.match(key(6, 10), /жоғалған жазбалардан/);
  assert.match(unit(5, 2).payload.body, /оқушылар саны да аз/);
  assert.match(unit(6, 2).payload.body, /уақыт ауқымы/);
});

// Test-only execution of bounded, trusted repository fixtures, NOT a runtime content validator.
// AST rejects imports, arbitrary calls and while loops before executing these authored snippets.
function python(code: string): string {
  const runner = [
    "import ast, json, sys",
    "source = json.loads(sys.stdin.read())",
    "tree = ast.parse(source)",
    "allowed = (ast.Module, ast.Assign, ast.AugAssign, ast.For, ast.If, ast.Expr, ast.Name, ast.Load, ast.Store, ast.Constant, ast.List, ast.Tuple, ast.Subscript, ast.Slice, ast.BinOp, ast.UnaryOp, ast.Add, ast.Sub, ast.Mult, ast.USub, ast.Compare, ast.Gt, ast.GtE, ast.Lt, ast.LtE, ast.Call, ast.Attribute)",
    "for node in ast.walk(tree):",
    "    assert isinstance(node, allowed), type(node).__name__",
    "    if isinstance(node, ast.Call):",
    "        assert (isinstance(node.func, ast.Name) and node.func.id in ('print', 'range', 'len')) or (isinstance(node.func, ast.Attribute) and node.func.attr == 'append')",
    "exec(compile(tree, '<trusted-pilot-test>', 'exec'), {'__builtins__': {}, 'print': print, 'range': range, 'len': len})",
  ].join("\n");
  const result = spawnSync(
    process.env.PYTHON ?? "python",
    ["-I", "-S", "-c", runner],
    {
      input: JSON.stringify(code),
      encoding: "utf8",
      timeout: 3000,
      maxBuffer: 8192,
    },
  );
  assert.equal(result.status, 0, result.error?.message ?? result.stderr);
  return result.stdout.replaceAll("\r\n", "\n").trim();
}

test("all 20 Informatics fixtures execute as explained, including code repairs and selected fragments", () => {
  const cases: [number, number, string, string?][] = [
    [3, 1, "6"],
    [3, 2, "2"],
    [3, 3, "13"],
    [3, 4, "16", unit(3, 4).payload.code!.replace("total = n", "total += n")],
    [3, 5, "2", unit(3, 5).payload.code!.replace("n > 4", "n >= 4")],
    [
      3,
      6,
      "15",
      unit(3, 6).payload.code!.replace(
        "    # бос орын",
        key(3, 6)
          .split("\n")
          .map((s) => "    " + s)
          .join("\n"),
      ),
    ],
    [3, 7, "3", unit(3, 7).payload.code!.replace("[3, 4, 1]", "[3, 4]")],
    [3, 8, "6"],
    [3, 9, "2\n4\n3\n6"],
    [3, 10, "14 3"],
    [4, 1, "20"],
    [4, 2, "[2, 7, 4, 9]"],
    [4, 3, "7"],
    [
      4,
      4,
      "8",
      unit(4, 4).payload.code!.replace("print(values[len(values)])", key(4, 4)),
    ],
    [4, 5, "4 9"],
    [
      4,
      6,
      "[4, 10, 7]",
      unit(4, 6).payload.code!.replace("# түзету циклі", key(4, 6)),
    ],
    [4, 7, "[7, 3, 7, 0]"],
    [4, 8, "[2, 6]"],
    [4, 9, "[1, 4, 7]"],
    [4, 10, "[3, 5, 10] [10]"],
  ];
  for (const [pack, index, expected, code] of cases) {
    assert.equal(
      python(code ?? unit(pack, index).payload.code!),
      expected,
      unit(pack, index).id,
    );
    if (index >= 3 && ![4, 6].includes(index))
      assert.equal(
        key(pack, index).replaceAll(", ", "\n"),
        expected.replaceAll(", ", "\n"),
        unit(pack, index).id + " key",
      );
  }
  for (const [p, i] of [
    [3, 4],
    [3, 6],
    [4, 4],
    [4, 6],
  ]) {
    const u = unit(p, i);
    for (const choice of u.payload.options!.filter((o) => o.id !== "correct")) {
      if (p === 3 && i === 6)
        assert.notEqual(
          python(
            u.payload.code!.replace(
              "    # бос орын",
              choice.text
                .split("\n")
                .map((s) => "    " + s)
                .join("\n"),
            ),
          ),
          "15",
        );
      if (p === 4 && i === 6)
        assert.notEqual(
          python(u.payload.code!.replace("# түзету циклі", choice.text)),
          "[4, 10, 7]",
        );
    }
  }
  // Known bug snippets fail their goals before the correct repair.
  assert.equal(python(unit(3, 4).payload.code!), "8");
  assert.equal(python(unit(3, 7).payload.code!), "2");
});

test("six packs have distinct bodies, feedback and mechanics; challenges combine reasoning", () => {
  for (const content of PILOT_CONTENT) {
    assert.equal(new Set(content.map((u) => u.payload.body)).size, 10);
    assert.equal(
      new Set(content.slice(2).map((u) => u.payload.feedback)).size,
      8,
    );
    assert.equal(new Set(content.map((u) => u.mechanic)).size, 10);
  }
  assert.equal(key(1, 10), "135");
  assert.equal(key(2, 10), "2080");
  assert.equal(key(3, 10), "14 3");
  assert.equal(key(4, 10), "[3, 5, 10] [10]");
  for (const p of [1, 2, 3, 4, 5, 6]) {
    assert.equal(unit(p, 10).difficulty, "hard");
    assert.equal(unit(p, 10).payload.options?.length, 4);
  }
  assert.ok(
    new Set(
      units
        .filter((u) => u.payload.options)
        .map((u) => u.payload.options!.findIndex((o) => o.id === "correct")),
    ).size > 1,
  );
});

test("revised pack remains private with unchanged IDs, all changed IDs documented and no review receipts", () => {
  assert.deepEqual(
    report.changedUnitIds,
    units.map((u) => u.id),
  );
  for (const u of units) {
    assert.equal(u.status, "needs_review");
    assert.equal(u.revision, 2);
    assert.equal(u.version, 1);
    assert.deepEqual(u.reviewMetadata, []);
    assert.equal(
      validateUnit(u, units, PILOT_REVISED_AT).errors.length,
      0,
      u.id,
    );
  }
  for (const subject of ["math", "cs", "reading_literacy"])
    assert.deepEqual(
      publishedUnits(units, subject, "kk", PILOT_REVISED_AT),
      [],
    );
  assert.equal(report.approved, 0);
  assert.equal(report.published, 0);
});
