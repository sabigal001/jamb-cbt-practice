from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient
from api.models import Profile, Question


class LambdaV2ApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.q = Question.objects.create(
            exam_type='JAMB',
            year=2025,
            subject='Physics',
            topic='Electricity',
            question_text='A 12V source across 4 ohms gives what current?',
            options_json=[
                {'id': 'A', 'text': '2 A'},
                {'id': 'B', 'text': '3 A'},
                {'id': 'C', 'text': '4 A'},
                {'id': 'D', 'text': '6 A'},
            ],
            correct_answer='B',
            explanation='I = V/R = 12/4 = 3A',
            status='published',
        )

    def test_health_and_public_endpoints(self):
        res = self.client.get('/api/health/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['status'], 'ok')

        q_res = self.client.get('/api/v2/questions/')
        self.assertEqual(q_res.status_code, 200)
        self.assertEqual(len(q_res.json()['questions']), 1)

        lb_res = self.client.get('/api/v2/leaderboard/')
        self.assertEqual(lb_res.status_code, 200)

    def test_register_login_attempt_and_checkout_flow(self):
        reg = self.client.post(
            '/api/v2/auth/register/',
            {'fullName': 'Tobi Ade', 'email': 'tobi@test.ng', 'password': 'password123'},
            format='json',
        )
        self.assertEqual(reg.status_code, 201)
        token = reg.json()['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        # Bookmark toggle
        bm = self.client.post('/api/v2/bookmarks/toggle/', {'questionId': self.q.id}, format='json')
        self.assertEqual(bm.status_code, 200)
        self.assertIn(str(self.q.id), bm.json()['questionIds'])

        # Save exam attempt
        att = self.client.post(
            '/api/v2/exams/attempts/',
            {
                'examType': 'JAMB',
                'subjects': ['Physics'],
                'totalQuestions': 1,
                'answeredCount': 1,
                'correctCount': 1,
                'score': 400,
                'maxScore': 400,
                'percentage': 100,
                'durationSeconds': 45,
                'subjectBreakdown': [{'subject': 'Physics', 'total': 1, 'correct': 1, 'percentage': 100}],
                'answers': {str(self.q.id): 'B'},
                'questionIds': [str(self.q.id)],
            },
            format='json',
        )
        self.assertEqual(att.status_code, 201)
        self.assertGreater(att.json()['user']['points'], 100)

        # Mock subscription checkout
        sub = self.client.post(
            '/api/v2/subscriptions/checkout/',
            {'planId': 'basic', 'simulateFailure': False},
            format='json',
        )
        self.assertEqual(sub.status_code, 200)
        self.assertEqual(sub.json()['user']['planId'], 'basic')

        # Student cannot access admin overview
        adm = self.client.get('/api/v2/admin/overview/')
        self.assertEqual(adm.status_code, 403)

    def test_admin_can_create_question_and_view_overview(self):
        admin_user = User.objects.create_user(username='admin@test.ng', email='admin@test.ng', password='password123')
        Profile.objects.create(user=admin_user, role='admin', is_verified=True)
        login = self.client.post(
            '/api/v2/auth/login/',
            {'email': 'admin@test.ng', 'password': 'password123'},
            format='json',
        )
        self.assertEqual(login.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.json()['tokens']['access']}")

        ov = self.client.get('/api/v2/admin/overview/')
        self.assertEqual(ov.status_code, 200)
        self.assertEqual(ov.json()['totalQuestions'], 1)
