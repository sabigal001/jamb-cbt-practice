from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from api.models import (
    LibraryResource,
    Profile,
    Question,
    TutorialCentre,
    TutorProfile,
)


class Command(BaseCommand):
    help = 'Seed Lambda demo accounts, sample questions, library resources, tutors, and centres.'

    def handle(self, *args, **options):
        # Demo student & admin accounts
        demo_users = [
            ('student@demo.lambda', 'lambda123', 'Adewale', 'Student', 'student', 'Demo Secondary School', 'Lagos', 1840, 5),
            ('admin@demo.lambda', 'admin123', 'Lambda', 'Admin', 'admin', 'Lambda HQ', 'Lagos', 0, 0),
            ('zainab@demo.lambda', 'lambda123', 'Zainab', 'Bello', 'student', "Queen's College Lagos", 'Lagos', 4820, 21),
            ('chinedu@demo.lambda', 'lambda123', 'Chinedu', 'Okafor', 'student', 'FGC Enugu', 'Enugu', 4610, 16),
            ('amina@demo.lambda', 'lambda123', 'Amina', 'Yusuf', 'student', 'Loyola Jesuit College', 'FCT Abuja', 4480, 14),
        ]
        for email, pwd, first, last, role, school, state, xp, streak in demo_users:
            user, created = User.objects.get_or_create(
                username=email,
                defaults={'email': email, 'first_name': first, 'last_name': last, 'is_staff': role == 'admin'},
            )
            if created:
                user.set_password(pwd)
                user.save()
            Profile.objects.get_or_create(
                user=user,
                defaults={
                    'role': role,
                    'school': school,
                    'state': state,
                    'total_xp': xp,
                    'streak': streak,
                    'is_verified': True,
                    'onboarding_completed': True,
                    'subjects_json': ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
                },
            )

        # Sample questions (only insert if empty)
        if Question.objects.count() == 0:
            sample_questions = [
                ('JAMB', 2025, 'Use of English', 'Lexis & Structure',
                 'Neither the laboratory assistants nor the supervisor _____ aware of the updated schedule.',
                 [{'id': 'A', 'text': 'were'}, {'id': 'B', 'text': 'are'}, {'id': 'C', 'text': 'was'}, {'id': 'D', 'text': 'have been'}],
                 'C', 'With "neither ... nor", the verb agrees with the closer subject ("the supervisor").', 'medium', ''),
                ('JAMB', 2025, 'Mathematics', 'Quadratic Equations',
                 'Find the roots of x² − 7x + 12 = 0.',
                 [{'id': 'A', 'text': 'x = 2 or 6'}, {'id': 'B', 'text': 'x = 3 or 4'}, {'id': 'C', 'text': 'x = −3 or −4'}, {'id': 'D', 'text': 'x = 1 or 12'}],
                 'B', 'Factoring gives (x − 3)(x − 4) = 0.', 'easy', 'x² − 7x + 12 = 0'),
                ('JAMB', 2025, 'Physics', 'Electricity',
                 'A 12 V battery is connected across a 4 Ω resistor. What current flows through it?',
                 [{'id': 'A', 'text': '0.33 A'}, {'id': 'B', 'text': '3 A'}, {'id': 'C', 'text': '8 A'}, {'id': 'D', 'text': '48 A'}],
                 'B', 'By Ohm’s Law, I = V / R = 12 / 4 = 3 A.', 'easy', 'V = I × R'),
                ('JAMB', 2025, 'Chemistry', 'Organic Nomenclature',
                 'What is the IUPAC name of CH₃–CH(CH₃)–CH₂–OH?',
                 [{'id': 'A', 'text': '2-methylpropan-1-ol'}, {'id': 'B', 'text': '1-methylpropan-2-ol'}, {'id': 'C', 'text': 'butan-2-ol'}, {'id': 'D', 'text': '3-methylpropan-1-ol'}],
                 'A', 'Longest chain with –OH has 3 carbons, methyl at C-2.', 'medium', 'CH₃–CH(CH₃)–CH₂–OH'),
                ('JAMB', 2025, 'Biology', 'Cell Biology',
                 'Which organelle is primarily responsible for producing ATP during aerobic respiration?',
                 [{'id': 'A', 'text': 'Ribosome'}, {'id': 'B', 'text': 'Mitochondrion'}, {'id': 'C', 'text': 'Golgi apparatus'}, {'id': 'D', 'text': 'Vacuole'}],
                 'B', 'Mitochondria generate most of the cell’s ATP.', 'easy', ''),
                ('WAEC', 2025, 'Economics', 'Demand & Supply',
                 'If the price of a normal good falls ceteris paribus, quantity demanded:',
                 [{'id': 'A', 'text': 'Decreases'}, {'id': 'B', 'text': 'Increases'}, {'id': 'C', 'text': 'Becomes zero'}, {'id': 'D', 'text': 'Stays unchanged'}],
                 'B', 'By the law of demand, lower price raises quantity demanded.', 'easy', ''),
            ]
            for exam, yr, sub, topic, text, opts, ans, exp, diff, formula in sample_questions:
                Question.objects.create(
                    exam_type=exam, year=yr, subject=sub, topic=topic,
                    question_text=text, options_json=opts, correct_answer=ans,
                    explanation=exp, difficulty=diff, formula=formula, status='published', is_sample=True,
                )

        if LibraryResource.objects.count() == 0:
            LibraryResource.objects.create(
                title='JAMB Physics Core Formula Sheet',
                category='Revision Sheets',
                subject='Physics',
                exam_type='JAMB',
                pages=6,
                read_time='12 min',
                summary='Kinematics, waves, optics, and electricity equations with SI units.',
                content_preview_json=['v = u + at', 'V = I × R', 'v = f × λ'],
            )
            LibraryResource.objects.create(
                title='Organic Chemistry Naming Quick Guide',
                category='Study Guides',
                subject='Chemistry',
                exam_type='JAMB',
                pages=10,
                read_time='18 min',
                summary='Step-by-step IUPAC nomenclature rules for common functional groups.',
                content_preview_json=['1. Identify principal group.', '2. Pick longest chain.', '3. Number lowest locant.'],
            )

        if TutorProfile.objects.count() == 0:
            TutorProfile.objects.create(
                name='Dr. Oluwaseun Adewale',
                subjects_json=['Physics', 'Mathematics'],
                location='Lagos (Ikeja)',
                mode='Hybrid',
                experience_years=9,
                hourly_rate_naira=4500,
                qualifications='M.Sc. Physics (Demo profile)',
                rating=4.9,
                sessions_completed=142,
                bio='Intuitive problem-solving for mechanics, electricity, and UTME speed.',
            )

        if TutorialCentre.objects.count() == 0:
            TutorialCentre.objects.create(
                name='Apex Scholars Hub (Demo Partner)',
                location='Surulere, Lagos',
                subjects_offered_json=['Use of English', 'Mathematics', 'Physics', 'Chemistry', 'Biology'],
                schedule='Mon–Sat · 9:00 AM – 4:00 PM',
                description='Sample tutorial centre offering weekend mock simulations.',
            )

        self.stdout.write(self.style.SUCCESS('Seeded Lambda V2 data!'))
        self.stdout.write('  Student: student@demo.lambda / lambda123')
        self.stdout.write('  Admin  : admin@demo.lambda   / admin123')
