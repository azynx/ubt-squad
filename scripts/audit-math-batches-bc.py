"""Independent, non-executing Python AST arithmetic audit of the Factory records.
This verifies answer models/keys, not founder editorial approval of prose.
"""
import sys
import ast
import hashlib
import json
import math
from pathlib import Path

batch = sys.argv[1].lower() if len(sys.argv)>1 else "b"
assert batch in ("b","c")
expected_records = 280 if batch=="b" else 320
data_path = Path(f"server/contentFactory/data/math-batch-{batch}-drafts.json")
records = json.loads(data_path.read_text(encoding="utf-8"))

def number(expression):
    def visit(node, depth=0):
        if depth > 40:
            raise ValueError("Expression depth")
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            return node.value
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
            return -visit(node.operand, depth + 1)
        if isinstance(node, ast.BinOp):
            left, right = visit(node.left, depth + 1), visit(node.right, depth + 1)
            if isinstance(node.op, ast.Add): return left + right
            if isinstance(node.op, ast.Sub): return left - right
            if isinstance(node.op, ast.Mult): return left * right
            if isinstance(node.op, ast.Div): return left / right
            if isinstance(node.op, ast.Pow): return left ** right
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "sqrt" and len(node.args) == 1 and not node.keywords:
            return math.sqrt(visit(node.args[0], depth + 1))
        raise ValueError("Unsupported AST node")
    result = visit(ast.parse(expression.replace("^", "**"), mode="eval").body)
    if not isinstance(result, (int, float)) or not math.isfinite(result):
        raise ValueError("Non-real/nonfinite result")
    return result

errors, checked = [], []
for unit in records:
    if unit["status"] != "needs_review" or any(r["operation"] != "edit" for r in unit["reviewMetadata"]):
        errors.append(unit["id"] + ": unexpected editorial state")
    if unit["learningAction"] == "learn": continue
    try:
        expected = number(unit["answerModel"]["expression"])
        options = unit["payload"]["options"]
        correct = [o["id"] for o in options if math.isclose(number(o["text"]), expected, rel_tol=0, abs_tol=1e-9)]
        if correct != unit["payload"]["correctAnswerIds"] or len(correct) != 1:
            raise ValueError("Exactly one numeric key must match independently recomputed answer")
        if len(set(number(o["text"]) for o in options)) != 4:
            raise ValueError("Duplicate numeric options")
        visual = unit["payload"].get("visual")
        if visual and visual["kind"] == "geometry":
            diagram = visual["diagram"]
            if diagram["type"] == "unit_circle":
                raise ValueError("Computed coordinate readout in assessment")
            if diagram["type"] == "triangle":
                points = diagram["points"]
                for i, label in enumerate(diagram["sides"]):
                    actual = math.dist(points[i], points[(i + 1) % 3])
                    if not math.isclose(float(label), actual):
                        raise ValueError("Inconsistent triangle side")
                corner = diagram["rightAngle"]
                p, a, b = points[corner], points[(corner+1)%3], points[(corner+2)%3]
                if not math.isclose(sum((a[j]-p[j])*(b[j]-p[j]) for j in range(2)),0):
                    raise ValueError("False right angle")
        checked.append({"id":unit["id"],"answer":expected})
    except (ValueError, ZeroDivisionError, OverflowError, KeyError) as exc:
        errors.append(unit["id"] + ": " + str(exc))

assert len(records) == expected_records and len(checked) == expected_records*8//10, (len(records), len(checked), errors)
report = {"implementation":"independent Python AST interpreter; no eval", "records":len(records), "assessmentsChecked":len(checked), "errors":errors, "factoryFileSha256":hashlib.sha256(data_path.read_text(encoding="utf-8").encode("utf-8")).hexdigest(),"fileDigestEncoding":"UTF-8 with LF line endings","editorialApproval":False,"answers":checked}
Path(f"docs/math-course/batch-{batch}-review/independent-audit.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
if errors: raise SystemExit("\n".join(errors))
status_path=Path(f"docs/math-course/batch-{batch}-review/summary.json")
status=json.loads(status_path.read_text(encoding="utf-8"))
status["independentArithmeticAudit"]=f"passed; {len(checked)} assessments"
status_path.write_text(json.dumps(status,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps({"records":len(records),"independentlyCheckedAssessments":len(checked),"errors":len(errors),"status":"needs_review"}))
