"""1,000 exam-worthy, mathematically verified practice questions across all 20 Lambda subjects.

Brings Lambda's bank from 400 -> 1,400 total questions.
Every quantitative item computes its exact answer and distractors programmatically
to guarantee 100% answer-key accuracy, and every item uses clean inline markdown
(**bold**, *italic*, `code`) rendered by FormattedText.

Distribution (exactly 1,000 questions):
- Mathematics: 220
- Physics: 200
- Chemistry: 140
- Biology: 110
- Use of English: 100
- Economics: 50
- Government: 40
- Literature in English: 25
- Financial Accounting: 20
- Further Mathematics: 20
- Computer Studies: 20
- Geography: 15
- Commerce: 10
- Agricultural Science: 10
- CRS: 5
- IRS: 5
- Civic Education: 5
- History: 5
"""

import math
import random


def _make_mcq(exam, year, subject, topic, text, correct_str, distractors, exp, diff='medium', formula=''):
    """Deterministically shuffle options while keeping the exact right answer letter."""
    unique_d = []
    for d in distractors:
        s = str(d)
        if s != str(correct_str) and s not in unique_d:
            unique_d.append(s)
    # Pad defensively if needed
    pad_i = 1
    while len(unique_d) < 3:
        candidate = f'{correct_str} ({pad_i})'
        if candidate not in unique_d:
            unique_d.append(candidate)
        pad_i += 1
    pool = [str(correct_str)] + unique_d[:3]
    rng = random.Random(f'{subject}:{topic}:{text}')
    rng.shuffle(pool)
    letters = ['A', 'B', 'C', 'D']
    ans_idx = pool.index(str(correct_str))
    opts = [{'id': letters[i], 'text': pool[i]} for i in range(4)]
    return (exam, year, subject, topic, text, opts, letters[ans_idx], exp, diff, formula)


def _q(exam, year, subject, topic, text, a, b, c, d, ans, exp, diff='medium', formula=''):
    return (
        exam, year, subject, topic, text,
        [{'id': 'A', 'text': a}, {'id': 'B', 'text': b}, {'id': 'C', 'text': c}, {'id': 'D', 'text': d}],
        ans, exp, diff, formula,
    )


EXAMS = ['JAMB', 'WAEC', 'NECO', 'Post-UTME', 'IJMB']
YEARS = [2021, 2022, 2023, 2024, 2025]


def _build_mathematics():
    out = []
    # 1. Linear equations: ax + b = c (40)
    for i in range(40):
        a = 2 + (i % 7)
        x = 2 + (i % 13) + (i // 10)
        b = 3 + (i % 11)
        c = a * x + b
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Linear Equations',
            f'Solve for `x`: `{a}x + {b} = {c}`.',
            x, [x + 1, x - 1 if x > 1 else x + 2, x + 3],
            f'Subtract `{b}` from both sides: `{a}x = {c - b}`. Divide by `{a}`: `x = **{x}**`.',
            'easy', f'{a}x + {b} = {c}',
        ))

    # 2. Quadratic roots by factoring: (x - r1)(x - r2) = 0 (30)
    for i in range(30):
        r1 = 1 + (i % 6)
        r2 = r1 + 1 + (i % 5)
        b = -(r1 + r2)
        c = r1 * r2
        ans = f'x = {r1} or {r2}'
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Quadratic Equations',
            f'Find the roots of `x² − {abs(b)}x + {c} = 0`.',
            ans,
            [f'x = {r1 + 1} or {r2 + 1}', f'x = −{r1} or −{r2}', f'x = {r1} or {r2 + 2}'],
            f'Factoring gives `(x − {r1})(x − {r2}) = 0`, so **`{ans}`**.',
            'medium', f'x² − {abs(b)}x + {c} = 0',
        ))

    # 3. Arithmetic Progression nth term (30)
    for i in range(30):
        a = 2 + (i % 9)
        d = 2 + (i % 6)
        n = 5 + (i % 10)
        tn = a + (n - 1) * d
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Arithmetic Progression',
            f'An AP has first term `a = {a}` and common difference `d = {d}`. Find the **{n}th** term.',
            tn, [tn + d, tn - d, a + n * d],
            f'Using `Tₙ = a + (n − 1)d`: `T{n} = {a} + ({n - 1} × {d}) = **{tn}**`.',
            'easy', 'Tₙ = a + (n − 1)d',
        ))

    # 4. Simple Interest (25)
    for i in range(25):
        p = 10000 * (2 + (i % 9))
        r = 3 + (i % 6)
        t = 2 + (i % 4)
        si = (p * r * t) // 100
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Simple Interest',
            f'Calculate the simple interest on `₦{p:,}` at `{r}%` per annum for `{t}` years.',
            f'₦{si:,}', [f'₦{si + 1000:,}', f'₦{si // 2:,}', f'₦{si * 2:,}'],
            f'`SI = (P × R × T) / 100 = ({p:,} × {r} × {t}) / 100 = **₦{si:,}**`.',
            'easy', 'I = PRT / 100',
        ))

    # 5. Differentiation at a point (25)
    for i in range(25):
        k = 2 + (i % 5)
        m = 1 + (i % 6)
        x0 = 1 + (i % 4)
        val = 2 * k * x0 + m
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Differentiation',
            f'If `y = {k}x² + {m}x − {i + 2}`, find `dy/dx` at `x = {x0}`.',
            val, [val + 2, val - m if val - m > 0 else val + 4, k * x0 + m],
            f'`dy/dx = {2 * k}x + {m}`. At `x = {x0}`, `dy/dx = {2 * k}({x0}) + {m} = **{val}**`.',
            'medium', f'y = {k}x² + {m}x − {i + 2}',
        ))

    # 6. Coordinate Geometry Gradient (20)
    for i in range(20):
        x1 = i % 5
        y1 = 1 + (i % 6)
        dx = 1 + (i % 4)
        grad = 1 + (i % 5)
        x2 = x1 + dx
        y2 = y1 + grad * dx
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Coordinate Geometry',
            f'Find the gradient of the line passing through `({x1}, {y1})` and `({x2}, {y2})`.',
            grad, [grad + 1, grad * 2, max(0, grad - 1) if grad > 1 else grad + 3],
            f'`m = ({y2} − {y1}) / ({x2} − {x1}) = {y2 - y1} / {dx} = **{grad}**`.',
            'easy', 'm = (y₂ − y₁) / (x₂ − x₁)',
        ))

    # 7. Polygon interior angle sum (15)
    for i in range(15):
        n = 4 + i
        s = (n - 2) * 180
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Geometry',
            f'Calculate the sum of the interior angles of a convex **{n}-sided** polygon.',
            f'{s}°', [f'{s + 180}°', f'{s - 180}°', f'{n * 90}°'],
            f'Sum = `(n − 2) × 180° = ({n} − 2) × 180° = **{s}°**`.',
            'easy', '(n − 2) × 180°',
        ))

    # 8. Percentages (20)
    for i in range(20):
        base = 200 * (i + 2)
        pct = 5 * (1 + (i % 9))
        res = (base * pct) // 100
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Percentages',
            f'What is `{pct}%` of `{base:,}`?',
            f'{res:,}', [f'{res + 20:,}', f'{max(10, res - 20):,}', f'{res * 2:,}'],
            f'`({pct} / 100) × {base:,} = **{res:,}**`.',
            'easy',
        ))

    # 9. Determinants of 2x2 matrices (15)
    for i in range(15):
        a = 3 + (i % 6)
        b = 1 + (i % 4)
        c = 1 + (i % 3)
        d = 2 + (i % 5)
        det = a * d - b * c
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Mathematics', 'Matrices',
            f'Evaluate the determinant of `[[{a}, {b}], [{c}, {d}]]`.',
            det, [det + 2, det - 2, a * d + b * c],
            f'`det = ({a} × {d}) − ({b} × {c}) = {a * d} − {b * c} = **{det}**`.',
            'medium', 'det = ad − bc',
        ))

    return out


def _build_physics():
    out = []
    # 1. Ohm's Law V = IR (35)
    for i in range(35):
        r = 2 + (i % 10)
        curr = 1 + (i % 8)
        v = curr * r
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Electricity',
            f'A `{v} V` battery drives current through a `{r} Ω` resistor. What is the current?',
            f'{curr} A', [f'{curr + 1} A', f'{curr * 2} A', f'{v + r} A'],
            f'By Ohm’s Law, `I = V / R = {v} / {r} = **{curr} A**`.',
            'easy', 'V = I × R',
        ))

    # 2. Kinematics v = u + at (30)
    for i in range(30):
        u = (i % 5) * 2
        a = 2 + (i % 6)
        t = 2 + (i % 7)
        v = u + a * t
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Kinematics',
            f'A body with initial velocity `{u} m/s` accelerates uniformly at `{a} m/s²` for `{t} s`. Find its final velocity.',
            f'{v} m/s', [f'{v + a} m/s', f'{a * t} m/s' if u > 0 else f'{v + 4} m/s', f'{v + 6} m/s'],
            f'`v = u + at = {u} + ({a} × {t}) = **{v} m/s**`.',
            'easy', 'v = u + at',
        ))

    # 3. Wave speed v = f * lambda (25)
    for i in range(25):
        f = 10 + i * 5
        lam = round(0.2 + (i % 7) * 0.2, 1)
        v = round(f * lam, 1)
        vs = f'{int(v)}' if v == int(v) else f'{v}'
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Waves',
            f'A wave of frequency `{f} Hz` has wavelength `{lam} m`. Calculate its speed.',
            f'{vs} m/s', [f'{round(v + 5, 1)} m/s', f'{round(v * 2, 1)} m/s', f'{round(max(1, v / 2), 1)} m/s'],
            f'`v = fλ = {f} × {lam} = **{vs} m/s**`.',
            'easy', 'v = f × λ',
        ))

    # 4. Newton's Second Law F = ma (25)
    for i in range(25):
        m = 2 + (i % 10)
        a = 1 + (i % 9)
        force = m * a
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Mechanics',
            f'What net force accelerates a `{m} kg` object at `{a} m/s²`?',
            f'{force} N', [f'{force + m} N', f'{m + a} N', f'{force * 2} N'],
            f'`F = ma = {m} × {a} = **{force} N**`.',
            'easy', 'F = ma',
        ))

    # 5. Potential Energy PE = mgh (25)
    for i in range(25):
        m = 2 + (i % 8)
        h = 3 + (i % 10)
        pe = m * 10 * h
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Work, Energy & Power',
            f'Find the gravitational potential energy of a `{m} kg` mass at height `{h} m` (`g = 10 m/s²`).',
            f'{pe} J', [f'{pe + 20} J', f'{m * h} J', f'{pe * 2} J'],
            f'`PE = mgh = {m} × 10 × {h} = **{pe} J**`.',
            'easy', 'PE = mgh',
        ))

    # 6. Electrical Power P = IV (20)
    for i in range(20):
        v = 6 * (1 + (i % 6))
        curr = 1 + (i % 5)
        p = v * curr
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Electricity',
            f'An appliance draws `{curr} A` from a `{v} V` supply. Calculate its power rating.',
            f'{p} W', [f'{p + v} W', f'{v + curr} W', f'{p // 2} W'],
            f'`P = IV = {curr} × {v} = **{p} W**`.',
            'easy', 'P = I × V',
        ))

    # 7. Kinetic Energy KE = 1/2 m v^2 (20)
    for i in range(20):
        m = 2 * (1 + (i % 5))
        v = 2 + (i % 6)
        ke = (m * v * v) // 2
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Work, Energy & Power',
            f'Calculate the kinetic energy of a `{m} kg` trolley moving at `{v} m/s`.',
            f'{ke} J', [f'{m * v * v} J', f'{ke + 10} J', f'{m * v} J'],
            f'`KE = ½mv² = ½ × {m} × {v}² = **{ke} J**`.',
            'medium', 'KE = ½mv²',
        ))

    # 8. Linear Momentum p = mv (20)
    for i in range(20):
        m = 3 + (i % 9)
        v = 2 + (i % 7)
        mom = m * v
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Physics', 'Momentum',
            f'What is the linear momentum of a `{m} kg` body moving at `{v} m/s`?',
            f'{mom} kg·m/s', [f'{mom + 3} kg·m/s', f'{m + v} kg·m/s', f'{mom * 2} kg·m/s'],
            f'`p = mv = {m} × {v} = **{mom} kg·m/s**`.',
            'easy', 'p = m × v',
        ))

    return out


def _build_chemistry():
    out = []
    compounds = [
        ('H₂O', 18, 'H=1, O=16'), ('CO₂', 44, 'C=12, O=16'), ('NH₃', 17, 'N=14, H=1'),
        ('NaCl', 58.5, 'Na=23, Cl=35.5'), ('CaCO₃', 100, 'Ca=40, C=12, O=16'),
        ('HCl', 36.5, 'H=1, Cl=35.5'), ('NaOH', 40, 'Na=23, O=16, H=1'),
        ('CH₄', 16, 'C=12, H=1'), ('C₂H₅OH', 46, 'C=12, H=1, O=16'),
        ('H₂SO₄', 98, 'H=1, S=32, O=16'), ('MgO', 40, 'Mg=24, O=16'),
        ('SO₂', 64, 'S=32, O=16'), ('HNO₃', 63, 'H=1, N=14, O=16'),
        ('CaO', 56, 'Ca=40, O=16'), ('O₂', 32, 'O=16'), ('N₂', 28, 'N=14'),
        ('C₂H₄', 28, 'C=12, H=1'), ('C₂H₆', 30, 'C=12, H=1'),
        ('KOH', 56, 'K=39, O=16, H=1'), ('Na₂CO₃', 106, 'Na=23, C=12, O=16'),
    ]
    # 1. Mole calculations n = m / M (40)
    for i in range(40):
        name, mm, atomic = compounds[i % len(compounds)]
        moles = 0.5 * (1 + (i % 6))
        mass = moles * mm
        mass_s = f'{int(mass)}' if mass == int(mass) else f'{mass}'
        moles_s = f'{int(moles)}' if moles == int(moles) else f'{moles}'
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Chemistry', 'Mole Concept',
            f'How many moles are present in `{mass_s} g` of **{name}** ({atomic})?',
            f'{moles_s} mol', [f'{moles + 0.5} mol', f'{moles + 1} mol', f'{round(moles * 2, 1)} mol'],
            f'Molar mass of `{name}` is `{mm} g/mol`. `n = m/M = {mass_s}/{mm} = **{moles_s} mol**`.',
            'medium', 'n = m / M',
        ))

    # 2. Gas volumes at STP (25)
    for i in range(25):
        moles = round(0.25 * (i + 1), 2)
        vol = round(moles * 22.4, 2)
        moles_s = f'{int(moles)}' if moles == int(moles) else f'{moles}'
        vol_s = f'{int(vol)}' if vol == int(vol) else f'{vol}'
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Chemistry', 'Gas Laws',
            f'What volume does `{moles_s} mol` of an ideal gas occupy at **STP** (`Vm = 22.4 dm³`)?',
            f'{vol_s} dm³', [f'{round(vol + 5.6, 2)} dm³', f'{round(vol * 2, 2)} dm³', f'{round(max(1.4, vol / 2), 2)} dm³'],
            f'`V = n × 22.4 = {moles_s} × 22.4 = **{vol_s} dm³**`.',
            'easy', 'V = n × 22.4 dm³',
        ))

    # 3. Boyle's Law P1V1 = P2V2 (25)
    for i in range(25):
        v1 = 4 + i * 2
        p1 = 1 + (i % 5)
        p2 = p1 * 2
        v2 = v1 // 2
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Chemistry', 'Gas Laws',
            f'At constant temperature, `{v1} dm³` of gas at `{p1} atm` is compressed to `{p2} atm`. Find its new volume.',
            f'{v2} dm³', [f'{v1} dm³', f'{v1 * 2} dm³', f'{v2 + 2} dm³'],
            f'Boyle’s Law: `P₁V₁ = P₂V₂`, so `V₂ = ({p1} × {v1}) / {p2} = **{v2} dm³**`.',
            'medium', 'P₁V₁ = P₂V₂',
        ))

    # 4. Atomic number / protons / electrons (25)
    elements = [
        ('Hydrogen', 1), ('Helium', 2), ('Lithium', 3), ('Carbon', 6), ('Nitrogen', 7),
        ('Oxygen', 8), ('Fluorine', 9), ('Neon', 10), ('Sodium', 11), ('Magnesium', 12),
        ('Aluminium', 13), ('Silicon', 14), ('Phosphorus', 15), ('Sulphur', 16), ('Chlorine', 17),
        ('Argon', 18), ('Potassium', 19), ('Calcium', 20), ('Iron', 26), ('Copper', 29),
        ('Zinc', 30), ('Silver', 47), ('Iodine', 53), ('Barium', 56), ('Gold', 79),
    ]
    for i, (el, z) in enumerate(elements):
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Chemistry', 'Atomic Structure',
            f'How many **protons** are in a neutral atom of **{el}** (atomic number `{z}`)?',
            z, [z + 1, z - 1 if z > 1 else z + 2, z * 2],
            f'Atomic number equals proton count, so **{el}** has **`{z}` protons**.',
            'easy',
        ))

    # 5. pH and acidity classification (25)
    for i in range(25):
        ph = i % 15
        if ph < 7:
            ans = 'Acidic'
        elif ph == 7:
            ans = 'Neutral'
        else:
            ans = 'Basic (alkaline)'
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Chemistry', 'Acids, Bases & Salts',
            f'An aqueous solution tested in Sample `#{i + 1}` has **pH `{ph}`**. How is it classified?',
            ans, [x for x in ['Acidic', 'Neutral', 'Basic (alkaline)', 'Radioactive'] if x != ans],
            f'At 25°C, `pH < 7` is acidic, `pH = 7` is neutral, and `pH > 7` is basic (`pH {ph}` → **{ans}**).',
            'easy',
        ))

    return out


def _build_biology():
    facts = [
        ('Cell Biology', 'Ribosome', 'Site of **protein synthesis** in cells'),
        ('Cell Biology', 'Chloroplast', 'Organelle where **photosynthesis** takes place in plants'),
        ('Cell Biology', 'Golgi apparatus', 'Modifies, packages, and secretes proteins'),
        ('Cell Biology', 'Lysosome', 'Contains digestive enzymes for intracellular breakdown'),
        ('Cell Biology', 'Vacuole', 'Maintains **turgor pressure** in plant cells'),
        ('Circulatory System', 'Left ventricle', 'Heart chamber with the thickest muscular wall'),
        ('Circulatory System', 'Pulmonary vein', 'Only vein carrying **oxygenated** blood to the heart'),
        ('Circulatory System', 'Pulmonary artery', 'Only artery carrying **deoxygenated** blood'),
        ('Circulatory System', 'Haemoglobin', 'Iron-containing pigment that binds oxygen in RBCs'),
        ('Digestive System', 'Pepsin', 'Enzyme that begins **protein** digestion in the stomach'),
        ('Digestive System', 'Lipase', 'Enzyme that breaks down **fats** into fatty acids and glycerol'),
        ('Digestive System', 'Maltase', 'Enzyme that hydrolyses maltose into **glucose**'),
        ('Digestive System', 'Villi', 'Finger-like projections increasing surface area in the ileum'),
        ('Excretion', 'Sweat glands', 'Skin structures that excrete water, salts, and traces of urea'),
        ('Excretion', 'Bowman’s capsule', 'Site of **ultrafiltration** in the nephron'),
        ('Nervous System', 'Medulla oblongata', 'Controls involuntary actions like heartbeat and breathing'),
        ('Nervous System', 'Cerebrum', 'Controls voluntary movement, memory, and reasoning'),
        ('Nervous System', 'Synapse', 'Junction gap between two consecutive neurones'),
        ('Sense Organs', 'Retina', 'Light-sensitive inner layer of the eye'),
        ('Sense Organs', 'Cochlea', 'Spiral inner-ear organ responsible for hearing'),
        ('Sense Organs', 'Eustachian tube', 'Equalises air pressure across the eardrum'),
        ('Hormones', 'Adrenaline', 'Fight-or-flight hormone secreted by adrenal glands'),
        ('Hormones', 'Glucagon', 'Hormone that raises low blood glucose levels'),
        ('Hormones', 'Thyroxine', 'Controls basal metabolic rate and requires iodine'),
        ('Genetics', 'DNA', 'Double-helix molecule storing hereditary instructions'),
        ('Genetics', 'Allele', 'Alternative form of the same gene'),
        ('Genetics', 'Homozygous', 'Possessing two identical alleles for a trait'),
        ('Genetics', 'Heterozygous', 'Possessing two different alleles for a trait'),
        ('Ecology', 'Commensalism', 'Relationship where one benefits and the other is unaffected'),
        ('Ecology', 'Parasitism', 'Relationship where one benefits while harming its host'),
        ('Ecology', 'Carrying capacity', 'Maximum population size an environment can sustain'),
        ('Ecology', 'Nitrogen-fixing bacteria', 'Convert atmospheric `N₂` into soil nitrates'),
        ('Plant Biology', 'Stomata', 'Leaf pores regulating gas exchange and transpiration'),
        ('Plant Biology', 'Guard cells', 'Control opening and closing of stomata'),
        ('Plant Biology', 'Transpiration', 'Loss of water vapour from aerial plant surfaces'),
        ('Plant Biology', 'Meristem', 'Actively dividing plant tissue responsible for growth'),
        ('Microbiology', 'Antibodies', 'Proteins produced by lymphocytes to neutralise antigens'),
        ('Microbiology', 'Vaccine', 'Stimulates active immunity without causing severe disease'),
        ('Support & Movement', 'Ligament', 'Connects **bone to bone** across a joint'),
        ('Support & Movement', 'Tendon', 'Connects **muscle to bone**'),
        ('Support & Movement', 'Cartilage', 'Smooth tissue cushioning bones at movable joints'),
        ('Nutrition', 'Vitamin A', 'Deficiency leads to **night blindness**'),
        ('Nutrition', 'Vitamin K', 'Essential for normal blood clotting'),
        ('Nutrition', 'Iron', 'Mineral required to build haemoglobin'),
        ('Nutrition', 'Calcium', 'Mineral needed for strong bones and teeth'),
        ('Respiration', 'Diaphragm', 'Dome-shaped muscle aiding breathing movements'),
        ('Respiration', 'Lactic acid', 'Product of anaerobic respiration in human muscle'),
        ('Reproduction', 'Placenta', 'Organ enabling nutrient and gas exchange in mammals'),
        ('Reproduction', 'Oviduct', 'Site where fertilisation normally occurs in humans'),
        ('Reproduction', 'Testosterone', 'Primary male sex hormone'),
        ('Evolution', 'Fossil', 'Preserved remains or trace of an ancient organism'),
        ('Evolution', 'Mutation', 'Random change in DNA sequence'),
        ('Classification', 'Mammals', 'Vertebrates with hair/fur and mammary glands'),
        ('Classification', 'Fungi', 'Eukaryotes with **chitin** cell walls'),
        ('Homeostasis', 'Osmoregulation', 'Control of water and solute balance in the body'),
    ]
    out = []
    all_terms = [f[1] for f in facts]
    for i, (topic, term, desc) in enumerate(facts):
        # Forward question (desc -> term)
        d_pool = [all_terms[(i + 7) % len(all_terms)], all_terms[(i + 15) % len(all_terms)], all_terms[(i + 29) % len(all_terms)]]
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Biology', topic,
            f'Which biological term or structure is best described as: {desc}?',
            term, d_pool, f'**{term}** matches the description: {desc}.', 'easy',
        ))
        # Reverse question (term -> desc)
        d_descs = [facts[(i + 5) % len(facts)][2], facts[(i + 19) % len(facts)][2], facts[(i + 31) % len(facts)][2]]
        out.append(_make_mcq(
            EXAMS[(i + 2) % 5], YEARS[(i + 1) % 5], 'Biology', topic,
            f'What is the primary role or definition of **{term}**?',
            desc, d_descs, f'**{term}** is correctly defined as: {desc}.', 'medium',
        ))
    return out


def _build_english():
    synonyms = [
        ('abundant', 'plentiful', ['scarce', 'fragile', 'temporary']),
        ('reluctant', 'unwilling', ['eager', 'polite', 'wealthy']),
        ('fragile', 'delicate', ['sturdy', 'noisy', 'ancient']),
        ('vivid', 'clear', ['dull', 'quiet', 'narrow']),
        ('genuine', 'authentic', ['fake', 'hasty', 'costly']),
        ('cautious', 'careful', ['reckless', 'proud', 'silent']),
        ('diminish', 'reduce', ['expand', 'celebrate', 'borrow']),
        ('rapid', 'swift', ['slow', 'bitter', 'rigid']),
        ('vacant', 'empty', ['crowded', 'bright', 'heavy']),
        ('lethal', 'deadly', ['harmless', 'tender', 'brief']),
        ('trivial', 'minor', ['crucial', 'giant', 'brave']),
        ('adequate', 'sufficient', ['lacking', 'strange', 'distant']),
        ('obsolete', 'outdated', ['modern', 'urgent', 'clever']),
        ('frugal', 'thrifty', ['wasteful', 'angry', 'lazy']),
        ('concise', 'brief', ['wordy', 'confusing', 'loud']),
        ('hostile', 'unfriendly', ['warm', 'cheerful', 'calm']),
        ('transparent', 'clear', ['opaque', 'hollow', 'sticky']),
        ('mandatory', 'compulsory', ['optional', 'casual', 'rare']),
        ('feasible', 'possible', ['impossible', 'fragile', 'bitter']),
        ('adversity', 'hardship', ['comfort', 'laughter', 'speed']),
        ('eloquent', 'articulate', ['silent', 'clumsy', 'rough']),
        ('lenient', 'merciful', ['harsh', 'greedy', 'weak']),
        ('subtle', 'slight', ['obvious', 'violent', 'heavy']),
        ('versatile', 'adaptable', ['rigid', 'boring', 'narrow']),
        ('coherent', 'logical', ['muddled', 'rude', 'short']),
    ]
    out = []
    # 25 Synonym + 25 Antonym = 50
    for i, (word, syn, ants) in enumerate(synonyms):
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Use of English', 'Nearest in Meaning',
            f'Choose the word **nearest in meaning** to *{word}*.',
            syn.capitalize(), [a.capitalize() for a in ants],
            f'*{word.capitalize()}* means **{syn}**.', 'easy',
        ))
        out.append(_make_mcq(
            EXAMS[(i + 1) % 5], YEARS[(i + 2) % 5], 'Use of English', 'Opposite in Meaning',
            f'Choose the word **opposite in meaning** to *{word}*.',
            ants[0].capitalize(), [syn.capitalize(), 'Similar', 'Ordinary'],
            f'**{ants[0].capitalize()}** is the antonym of *{word}*.', 'easy',
        ))

    # 50 Grammar / Concord / Idiom / Register / Spelling
    grammar = [
        ('Neither Tayo nor his brothers _____ present at the rehearsal.', 'were', ['was', 'is', 'has been'], 'With *neither...nor*, the verb agrees with the closer plural subject (*brothers*).'),
        ('Each of the finalists _____ awarded a scholarship certificate.', 'was', ['were', 'are', 'have been'], '*Each* is singular and takes **was**.'),
        ('The committee _____ divided on the final budget proposal.', 'were', ['was', 'is', 'has'], 'When acting as individuals in disagreement, a collective noun takes a plural verb.'),
        ('She is accustomed _____ waking up before dawn.', 'to', ['with', 'for', 'at'], 'The correct expression is **accustomed to** + gerund.'),
        ('He insisted _____ paying for the chemistry textbook.', 'on', ['at', 'to', 'by'], 'The verb *insist* collocates with **on**.'),
        ('The thieves made away _____ the laboratory microscope.', 'with', ['for', 'from', 'to'], '**Make away with** means to steal and flee.'),
        ('We arrived _____ the examination hall twenty minutes early.', 'at', ['in', 'to', 'by'], 'Use **arrive at** for specific buildings or venues.'),
        ('They are capable _____ achieving 300+ in UTME.', 'of', ['to', 'for', 'in'], '**Capable of** + gerund is standard usage.'),
        ('She prevented the glass _____ falling off the bench.', 'from', ['to', 'of', 'with'], 'Use **prevent someone/something from** + gerund.'),
        ('Wait for me; I will be back _____ a few minutes.', 'in', ['at', 'on', 'by'], 'Use **in** for future elapsed time.'),
        ('The news about the scholarship _____ very encouraging.', 'is', ['are', 'were', 'have been'], '*News* is uncountable and takes a **singular verb**.'),
        ('A pair of trousers _____ hanging behind the door.', 'is', ['are', 'were', 'have'], '*A pair of* is the singular head noun.'),
        ('The jury _____ reached its unanimous verdict.', 'has', ['have', 'are', 'were'], 'Acting as one unit, *jury* takes **has**.'),
        ('He ran as fast as he could, _____ he missed the bus.', 'yet', ['so', 'because', 'unless'], '*Yet* correctly signals contrast.'),
        ('Unless you practise daily, you _____ struggle with speed.', 'will', ['would', 'had', 'were'], 'First conditional pairs present simple with **will**.'),
        ('If she had revised earlier, she _____ passed easily.', 'would have', ['will have', 'would', 'had'], 'Third conditional requires **would have + past participle**.'),
        ('By next June, we _____ completed the syllabus.', 'will have', ['have', 'had', 'are'], 'Future perfect fits completion before a future time.'),
        ('I would rather read _____ watch movies tonight.', 'than', ['to', 'over', 'from'], '**Would rather X than Y** is the exact pattern.'),
        ('It is high time the candidates _____ revising.', 'started', ['start', 'starting', 'will start'], '**It is high time + past simple** expresses urgency.'),
        ('He congratulated me _____ my excellent mock score.', 'on', ['for', 'about', 'with'], 'Use **congratulate someone on**.'),
        ('The phrase *"once in a blue moon"* means:', 'Very rarely', ['Every week', 'In the morning', 'Very loudly'], 'An event happening *once in a blue moon* is **extremely rare**.'),
        ('The idiom *"hit the nail on the head"* means:', 'Be exactly right', ['Miss the target', 'Argue loudly', 'Quit early'], 'It means identifying the exact point or truth.'),
        ('To *"let the cat out of the bag"* means:', 'Reveal a secret', ['Adopt a pet', 'Run quickly', 'Study hard'], 'It means disclosing hidden information.'),
        ('*"A piece of cake"* describes a task that is:', 'Very easy', ['Very expensive', 'Dangerous', 'Boring'], 'Something effortless is *a piece of cake*.'),
        ('To *"break a leg"* in theatre means:', 'Good luck', ['Get injured', 'Leave early', 'Shout loudly'], 'It is a traditional wish for **good luck**.'),
    ]
    for i, (q_text, ans, ds, exp) in enumerate(grammar):
        out.append(_make_mcq(EXAMS[i % 5], YEARS[i % 5], 'Use of English', 'Lexis & Structure', q_text, ans, ds, exp, 'medium'))

    spellings = [
        ('Necessary', ['Necesary', 'Neccessary', 'Necessery']),
        ('Privilege', ['Priviledge', 'Privilage', 'Privelege']),
        ('Separate', ['Seperate', 'Separete', 'Seperat']),
        ('Definitely', ['Definately', 'Definitly', 'Definetly']),
        ('Calendar', ['Calender', 'Calandar', 'Calendor']),
        ('Committee', ['Commitee', 'Comittee', 'Committe']),
        ('Rhythm', ['Rythm', 'Rhythem', 'Rhythim']),
        ('Conscience', ['Conscence', 'Consience', 'Consciense']),
        ('Guarantee', ['Garantee', 'Guarrantee', 'Guarantyee']),
        ('Maintenance', ['Maintainance', 'Maintenence', 'Maintanance']),
        ('Schedule', ['Scedule', 'Shedule', 'Schadule']),
        ('Foreign', ['Foriegn', 'Forein', 'Foraign']),
        ('Amateur', ['Amatuer', 'Ameteur', 'Amature']),
        ('Questionnaire', ['Questionaire', 'Questionnair', 'Questioneer']),
        ('Environment', ['Enviroment', 'Environement', 'Enviromment']),
        ('Government', ['Goverment', 'Governement', 'Govrnment']),
        ('Pronunciation', ['Pronounciation', 'Pronunsiation', 'Pronunciashun']),
        ('Recommend', ['Reccommend', 'Recomend', 'Recommand']),
        ('Tomorrow', ['Tommorow', 'Tomorow', 'Tommorrow']),
        ('Queue', ['Que', 'Qeuue', 'Queu']),
        ('Argument', ['Arguement', 'Argumant', 'Arguemnt']),
        ('Occasion', ['Ocasion', 'Occassion', 'Okkasion']),
        ('Success', ['Sucess', 'Succcess', 'Succes']),
        ('Receive', ['Recieve', 'Receve', 'Receeve']),
        ('Accommodation', ['Accomodation', 'Acommodation', 'Accommodaton']),
    ]
    for i, (right, wrongs) in enumerate(spellings):
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Use of English', 'Spelling',
            f'Identify the **correctly spelt** word in Set `#{i + 1}`:',
            right, wrongs, f'The standard English spelling is **`{right}`**.', 'easy',
        ))
    return out


def _build_bulk_concepts(subject, items, count_limit=None):
    """Turn (topic, question, answer, distractors, explanation) tuples into MCQs."""
    out = []
    use = items[:count_limit] if count_limit else items
    for i, (topic, q_text, ans, ds, exp) in enumerate(use):
        out.append(_make_mcq(EXAMS[i % 5], YEARS[i % 5], subject, topic, q_text, ans, ds, exp, 'medium'))
    return out


def _build_social_and_electives():
    out = []
    # Economics (50) — 25 elasticity/cost calculations + 25 concept items
    for i in range(25):
        dp = 4 + i * 2
        dq = dp * 2 if i % 3 == 0 else (dp if i % 3 == 1 else max(2, dp // 2))
        ped = round(dq / dp, 2)
        kind = 'Elastic' if ped > 1 else ('Unitary elastic' if ped == 1 else 'Inelastic')
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Economics', 'Elasticity of Demand',
            f'If price falls by `{dp}%` and quantity demanded rises by `{dq}%`, demand is:',
            kind, [k for k in ['Elastic', 'Inelastic', 'Unitary elastic', 'Perfectly zero'] if k != kind],
            f'`PED = {dq}% / {dp}% = {ped}`, so demand is **{kind}**.', 'medium', 'PED = %ΔQ / %ΔP',
        ))
    for i in range(25):
        fc = 1000 * (i + 1)
        vc = 500 * (i + 2)
        tc = fc + vc
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Economics', 'Cost Concepts',
            f'A firm incurs Fixed Cost `₦{fc:,}` and Variable Cost `₦{vc:,}`. What is its Total Cost?',
            f'₦{tc:,}', [f'₦{tc + 500:,}', f'₦{abs(vc - fc):,}', f'₦{tc * 2:,}'],
            f'`TC = FC + VC = ₦{fc:,} + ₦{vc:,} = **₦{tc:,}**`.', 'easy', 'TC = FC + VC',
        ))

    # Government (40)
    gov_topics = [
        ('Legislature', 'Main law-making body', 'Enacts, amends, and repeals statutes'),
        ('Executive', 'Policy implementation branch', 'Enforces laws and runs public ministries'),
        ('Judiciary', 'Court system', 'Interprets laws and resolves disputes'),
        ('Federalism', 'Shared sovereignty', 'Power divided between central and state tiers'),
        ('Unitary system', 'Single central authority', 'Local bodies derive power from the centre'),
        ('Confederalism', 'Loose union of states', 'Component states hold primary sovereignty'),
        ('Separation of Powers', 'Check against tyranny', 'Branches operate independently to balance power'),
        ('Checks and Balances', 'Mutual oversight', 'Each arm limits excess power of the others'),
        ('Rule of Law', 'Supremacy of law', 'Citizens and leaders are equally subject to law'),
        ('Sovereignty', 'Supreme state power', 'Freedom from external political control'),
        ('Democracy', 'Popular government', 'Citizens choose leaders in free elections'),
        ('Oligarchy', 'Rule by a few', 'Small privileged group controls governance'),
        ('Aristocracy', 'Hereditary elite rule', 'Power concentrated in a noble class'),
        ('Theocracy', 'Religious authority', 'State governed according to divine law'),
        ('Parliamentary system', 'Fused executive & legislature', 'Prime Minister comes from parliament majority'),
        ('Presidential system', 'Separated executive', 'President is both head of state and government'),
        ('Bicameralism', 'Two-chamber legislature', 'Senate and House of Representatives'),
        ('Unicameralism', 'One-chamber legislature', 'Single legislative assembly passes bills'),
        ('Franchise', 'Right to vote', 'Electoral eligibility of adult citizens'),
        ('Gerrymandering', 'Biased boundary drawing', 'Manipulating districts to favour one party'),
    ]
    gov_names = [g[0] for g in gov_topics]
    for i, (name, clue, desc) in enumerate(gov_topics):
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Government', 'Political Concepts',
            f'Which concept in Government corresponds to **{clue}**?',
            name, [gov_names[(i + 3) % 20], gov_names[(i + 7) % 20], gov_names[(i + 11) % 20]],
            f'**{name}**: {desc}.', 'easy',
        ))
        out.append(_make_mcq(
            EXAMS[(i + 1) % 5], YEARS[(i + 1) % 5], 'Government', 'Political Concepts',
            f'Which statement best describes **{name}**?',
            desc, [gov_topics[(i + 4) % 20][2], gov_topics[(i + 9) % 20][2], gov_topics[(i + 14) % 20][2]],
            f'**{name}** means: {desc}.', 'medium',
        ))

    # Literature in English (25)
    lit_items = [
        ('Poetry', 'A 14-line poem with a fixed rhyme scheme is called a:', 'Sonnet', ['Ballad', 'Ode', 'Limerick'], 'A **sonnet** traditionally has 14 lines.'),
        ('Poetry', 'A poem praising a person, event, or idea is an:', 'Ode', ['Elegy', 'Satire', 'Farce'], 'An **ode** celebrates its subject.'),
        ('Poetry', 'A rhythmic narrative poem often set to music is a:', 'Ballad', ['Epic', 'Haiku', 'Sonnet'], '**Ballads** tell stories in musical stanzas.'),
        ('Poetry', 'Poetry without a regular rhyme scheme or metre is:', 'Free verse', ['Blank verse', 'Couplet', 'Quatrain'], '**Free verse** avoids strict rhyme/metre.'),
        ('Poetry', 'Unrhymed iambic pentameter is known as:', 'Blank verse', ['Free verse', 'Ballad', 'Ode'], 'Shakespeare often wrote in **blank verse**.'),
        ('Figures of Speech', 'Addressing an absent person or object directly is:', 'Apostrophe', ['Simile', 'Pun', 'Litotes'], '**Apostrophe** speaks to something absent or inanimate.'),
        ('Figures of Speech', 'A clever play on words with double meaning is a:', 'Pun', ['Hyperbole', 'Alliteration', 'Elegy'], 'A **pun** exploits homophones or multiple meanings.'),
        ('Figures of Speech', 'Understatement formed by negating the opposite (*not bad*) is:', 'Litotes', ['Hyperbole', 'Irony', 'Metaphor'], '**Litotes** uses double negatives for mild praise.'),
        ('Figures of Speech', 'Using a part to represent the whole (*all hands on deck*) is:', 'Synecdoche', ['Oxymoron', 'Simile', 'Euphemism'], '**Synecdoche** substitutes part for whole.'),
        ('Figures of Speech', 'Using a closely associated name (*the Crown* for monarch) is:', 'Metonymy', ['Personification', 'Alliteration', 'Satire'], '**Metonymy** links a concept to a related object.'),
        ('Drama', 'A humorous play mocking human folly is a:', 'Satire', ['Tragedy', 'Elegy', 'Epic'], '**Satire** uses wit to expose weakness.'),
        ('Drama', 'A dramatic weakness leading to a tragic hero’s downfall is:', 'Hamartia', ['Catharsis', 'Prologue', 'Chorus'], '**Hamartia** is the tragic flaw.'),
        ('Drama', 'Emotional cleansing experienced by the audience at tragedy’s end is:', 'Catharsis', ['Conflict', 'Plot', 'Tone'], '**Catharsis** releases pity and fear.'),
        ('Drama', 'Introductory speech before Act I begins is a:', 'Prologue', ['Epilogue', 'Aside', 'Soliloquy'], 'A **prologue** sets up the story.'),
        ('Drama', 'Concluding remarks delivered after the play ends are an:', 'Epilogue', ['Prologue', 'Monologue', 'Stanza'], 'An **epilogue** closes the narrative.'),
        ('Prose', 'The sequence of interconnected events in a story is the:', 'Plot', ['Tone', 'Mood', 'Diction'], '**Plot** structures beginning, climax, and resolution.'),
        ('Prose', 'The author’s choice of words is referred to as:', 'Diction', ['Setting', 'Theme', 'Conflict'], '**Diction** shapes voice and style.'),
        ('Prose', 'The emotional atmosphere felt by the reader is the:', 'Mood', ['Plot', 'Antagonist', 'Foil'], '**Mood** captures how a passage feels.'),
        ('Prose', 'The author’s attitude toward the subject is the:', 'Tone', ['Setting', 'Metre', 'Rhyme'], '**Tone** conveys irony, warmth, or seriousness.'),
        ('Prose', 'A character contrasting sharply with another to highlight traits is a:', 'Foil', ['Narrator', 'Chorus', 'Speaker'], 'A **foil** sharpens key qualities of another character.'),
        ('Sound Devices', 'Repetition of vowel sounds within nearby words is:', 'Assonance', ['Alliteration', 'Consonance', 'Onomatopoeia'], '**Assonance** echoes vowel sounds.'),
        ('Sound Devices', 'Repetition of final consonant sounds is:', 'Consonance', ['Assonance', 'Metaphor', 'Irony'], '**Consonance** echoes ending consonants.'),
        ('Devices', 'An apparently contradictory statement containing truth is a:', 'Paradox', ['Simile', 'Pun', 'Ballad'], 'A **paradox** reveals deeper insight through contradiction.'),
        ('Devices', 'The turning point of maximum tension in a plot is the:', 'Climax', ['Exposition', 'Resolution', 'Prologue'], 'The **climax** drives the story toward resolution.'),
        ('Devices', 'Hints dropped early in a story about later events illustrate:', 'Foreshadowing', ['Flashback', 'Satire', 'Irony'], '**Foreshadowing** builds suspense.'),
    ]
    out.extend(_build_bulk_concepts('Literature in English', lit_items))

    # Financial Accounting (20) — exact arithmetic!
    for i in range(20):
        cap = 50000 * (1 + (i % 6))
        liab = 15000 * (1 + (i % 5))
        assets = cap + liab
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Financial Accounting', 'Accounting Equation',
            f'If Capital is `₦{cap:,}` and Liabilities are `₦{liab:,}`, calculate Total Assets.',
            f'₦{assets:,}', [f'₦{cap - liab:,}', f'₦{assets + 10000:,}', f'₦{assets * 2:,}'],
            f'`Assets = Capital + Liabilities = ₦{cap:,} + ₦{liab:,} = **₦{assets:,}**`.',
            'easy', 'A = C + L',
        ))

    # Further Mathematics (20) — exact dot products!
    for i in range(20):
        a1, a2 = 1 + (i % 5), 2 + (i % 4)
        b1, b2 = 2 + (i % 4), 1 + (i % 6)
        dot = a1 * b1 + a2 * b2
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Further Mathematics', 'Vectors',
            f'Compute the dot product of **`a = ({a1}, {a2})`** and **`b = ({b1}, {b2})`**.',
            dot, [dot + 2, dot - 1, a1 * b2 + a2 * b1],
            f'`a · b = ({a1}×{b1}) + ({a2}×{b2}) = {a1 * b1} + {a2 * b2} = **{dot}**`.',
            'medium', 'a·b = a₁b₁ + a₂b₂',
        ))

    # Computer Studies (20) — exact binary to decimal conversions!
    for i in range(20):
        val = 12 + i * 3
        b_str = bin(val)[2:]
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Computer Studies', 'Number Bases',
            f'Convert the binary number **`{b_str}₂`** to decimal (base 10).',
            val, [val + 1, val - 1, val + 2],
            f'Evaluating place values of `{b_str}₂` gives **`{val}₁₀`**.',
            'easy',
        ))

    # Geography (15) — exact longitude time difference! (15° = 1 hour = 60 min)
    for i in range(15):
        deg = 15 * (i + 1)
        hrs = deg // 15
        out.append(_make_mcq(
            EXAMS[i % 5], YEARS[i % 5], 'Geography', 'Time & Longitude',
            f'Two towns are separated by **`{deg}°`** of longitude. What is their local time difference?',
            f'{hrs} hour(s)', [f'{hrs + 1} hour(s)', f'{hrs + 2} hour(s)', f'{hrs * 2} hour(s)'],
            f'Earth rotates `15°` per hour: `{deg}° / 15° = **{hrs} hour(s)**`.',
            'easy', 'Δt = Δλ / 15°',
        ))

    # Commerce (10)
    commerce_items = [
        ('Trade', 'Buying goods abroad to resell in another foreign country is:', 'Entrepôt trade', ['Home trade', 'Barter', 'Retail'], '**Entrepôt trade** re-exports imported goods.'),
        ('Documents', 'Document sent by a seller quoting price before order is:', 'Quotation', ['Receipt', 'Debit note', 'Waybill'], 'A **quotation** states prices and terms.'),
        ('Documents', 'Document accompanying goods in transit via road/rail is a:', 'Consignment note (waybill)', ['Share certificate', 'Cheque', 'Promissory note'], 'A **waybill** lists cargo details.'),
        ('Banking', 'The central monetary regulator in Nigeria is the:', 'CBN', ['SEC', 'CAC', 'NAFDAC'], 'The **Central Bank of Nigeria** regulates banking.'),
        ('Insurance', 'Sharing risk between two or more insurance firms is:', 'Reinsurance / Co-insurance', ['Arbitrage', 'Dividend', 'Overdraft'], 'Insurers spread large risks via **reinsurance**.'),
        ('Business', 'Maximum number of partners in a general commercial partnership is typically:', '20', ['2', '5', '100'], 'Traditionally capped at **20** partners.'),
        ('Stock Market', 'Profit paid to company shareholders is called a:', 'Dividend', ['Premium', 'Tariff', 'Interest'], 'Companies distribute earnings as **dividends**.'),
        ('Marketing', 'Promoting products through paid media channels is:', 'Advertising', ['Warehousing', 'Insurance', 'Factoring'], '**Advertising** builds awareness via media.'),
        ('Credit', 'A bank allowing withdrawals above the account balance offers an:', 'Overdraft', ['Endowment', 'Invoice', 'Bond'], 'An **overdraft** is short-term bank credit.'),
        ('Business', 'Agency responsible for registering companies in Nigeria is:', 'CAC', ['CBN', 'FRSC', 'JAMB'], 'The **Corporate Affairs Commission (CAC)** handles registration.'),
    ]
    out.extend(_build_bulk_concepts('Commerce', commerce_items))

    # Agricultural Science (10)
    agri_items = [
        ('Soil Science', 'The organic fraction of soil formed from decayed matter is:', 'Humus', ['Gravel', 'Clay', 'Sand'], '**Humus** boosts fertility and moisture retention.'),
        ('Crop Science', 'Growing two or more crops on the same plot simultaneously is:', 'Mixed cropping', ['Monocropping', 'Overgrazing', 'Weeding'], '**Mixed cropping** lowers failure risk.'),
        ('Crop Science', 'Removal of unwanted plants competing for nutrients is:', 'Weeding', ['Mulching', 'Irrigation', 'Harvesting'], '**Weeding** protects crop yields.'),
        ('Soil Conservation', 'Covering soil surface with dry leaves to reduce evaporation is:', 'Mulching', ['Liming', 'Burning', 'Tilling'], '**Mulching** conserves moisture and curbs weeds.'),
        ('Animal Science', 'Disease-causing organisms affecting livestock are called:', 'Pathogens', ['Pollens', 'Fertilizers', 'Humus'], '**Pathogens** include bacteria, viruses, and parasites.'),
        ('Animal Science', 'Process of separating young animals from mothers’ milk is:', 'Weaning', ['Castration', 'Shearing', 'Vaccination'], '**Weaning** transitions young stock to solid feed.'),
        ('Soil Chemistry', 'Adding lime (`CaCO₃`) to acidic soil primarily helps to:', 'Raise pH (reduce acidity)', ['Kill earthworms', 'Lower nitrogen', 'Remove clay'], '**Liming** neutralises excessive soil acidity.'),
        ('Farm Tools', 'Which tool is used for digging and turning garden soil?', 'Spade / Hoe', ['Sprayer', 'Thermometer', 'Scale'], 'Hoes and spades loosen and turn topsoil.'),
        ('Ecology', 'Wearing away of topsoil by wind or running water is:', 'Soil erosion', ['Germination', 'Photosynthesis', 'Rotation'], '**Soil erosion** depletes fertile land.'),
        ('Crop Science', 'Seeds containing **two** cotyledons are classified as:', 'Dicotyledons', ['Monocotyledons', 'Bryophytes', 'Fungi'], '**Dicots** (e.g. beans) have two seed leaves.'),
    ]
    out.extend(_build_bulk_concepts('Agricultural Science', agri_items))

    # CRS (5)
    out.extend(_build_bulk_concepts('CRS', [
        ('Old Testament', 'Who received the Ten Commandments on Mount Sinai?', 'Moses', ['Aaron', 'David', 'Elijah'], '**Moses** received the law on Sinai.'),
        ('Old Testament', 'Which prophet confronted the prophets of Baal on Mount Carmel?', 'Elijah', ['Isaiah', 'Jonah', 'Amos'], '**Elijah** demonstrated the power of God.'),
        ('Old Testament', 'Who interpreted Pharaoh’s dreams in Egypt?', 'Joseph', ['Daniel', 'Samuel', 'Jacob'], '**Joseph** foresaw seven years of plenty and famine.'),
        ('Gospels', 'Who baptised Jesus in the River Jordan?', 'John the Baptist', ['Peter', 'Paul', 'Andrew'], '**John the Baptist** prepared the way.'),
        ('Early Church', 'On the road to which city did Saul experience his conversion?', 'Damascus', ['Rome', 'Athens', 'Jericho'], 'Saul became Paul after his **Damascus** encounter.'),
    ]))

    # IRS (5)
    out.extend(_build_bulk_concepts('IRS', [
        ('Pillars of Islam', 'The declaration of faith (*Shahadah*) affirms:', 'Oneness of Allah and prophethood of Muhammad', ['Five fasts', 'Annual charity', 'Travel to Rome'], '**Shahadah** is the first pillar of Islam.'),
        ('Pillars of Islam', 'The pilgrimage to Makkah obligatory once in a lifetime for those able is:', 'Hajj', ['Zakat', 'Salat', 'Sawm'], '**Hajj** occurs in Dhul-Hijjah.'),
        ('Quran', 'The longest Surah in the Glorious Quran is:', 'Surah Al-Baqarah', ['Surah Al-Ikhlas', 'Surah Al-Falaq', 'Surah Al-Asr'], '**Al-Baqarah** has 286 verses.'),
        ('Angels', 'Which angel delivered revelation to Prophet Muhammad (SAW)?', 'Jibril (AS)', ['Mikail (AS)', 'Israfil (AS)', 'Malik (AS)'], '**Angel Jibril** conveyed the Quran.'),
        ('Ethics', 'Trustworthiness in handling duties and property is known as:', 'Amanah', ['Riba', 'Shirk', 'Kibr'], '**Amanah** is a core Islamic moral virtue.'),
    ]))

    # Civic Education (5)
    out.extend(_build_bulk_concepts('Civic Education', [
        ('National Identity', 'The green stripes on Nigeria’s flag symbolise:', 'Agriculture', ['Ice', 'Gold', 'Coal'], 'Green represents **agriculture**; white represents peace.'),
        ('National Identity', 'The white stripe on Nigeria’s flag symbolises:', 'Peace and unity', ['Oil', 'Rain', 'Mountains'], 'White stands for **peace and unity**.'),
        ('Law', 'Agency responsible for regulating food and drugs in Nigeria is:', 'NAFDAC', ['CBN', 'FRSC', 'INEC'], '**NAFDAC** safeguards food and medicine standards.'),
        ('Democracy', 'Body responsible for conducting federal elections in Nigeria is:', 'INEC', ['EFCC', 'FRSC', 'NBS'], '**INEC** conducts presidential and national elections.'),
        ('Anti-Corruption', 'Agency focused on tackling economic and financial crimes is:', 'EFCC', ['NAFDAC', 'FRSC', 'WAEC'], '**EFCC** investigates financial fraud.'),
    ]))

    # History (5)
    out.extend(_build_bulk_concepts('History', [
        ('Ancient Africa', 'The Great Pyramids of Giza were built in ancient:', 'Egypt', ['Ghana', 'Mali', 'Oyo'], 'Ancient **Egypt** built monumental pyramids.'),
        ('West Africa', 'Which ancient empire had **Timbuktu** as a renowned learning centre?', 'Mali Empire', ['Ashanti', 'Zulu', 'Benin'], '**Timbuktu** flourished under the Mali and Songhai empires.'),
        ('Nigeria', 'The historic **Oyo Empire** was led by a ruler titled the:', 'Alaafin', ['Oba', 'Emir', 'Obi'], 'The **Alaafin** ruled the Oyo Empire.'),
        ('Nigeria', 'The **Sokoto Caliphate** was founded in the early 19th century by:', 'Usman dan Fodio', ['Lord Lugard', 'Mansa Musa', 'King Jaja'], '**Usman dan Fodio** led the 1804 Sokoto Jihad.'),
        ('Modern Africa', 'Who became South Africa’s first Black president in 1994?', 'Nelson Mandela', ['Kwame Nkrumah', 'Julius Nyerere', 'Desmond Tutu'], '**Nelson Mandela** led the post-apartheid transition.'),
    ]))

    return out


EXTRA_QUESTIONS_1000 = (
    _build_mathematics()
    + _build_physics()
    + _build_chemistry()
    + _build_biology()
    + _build_english()
    + _build_social_and_electives()
)
