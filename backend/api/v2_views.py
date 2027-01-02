import csv
import json
import os
import random
import requests
from datetime import date, timedelta
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    AIConversation,
    AIMessage,
    DirectMessage,
    ExamAttempt,
    LibraryResource,
    Profile,
    Question,
    QuestionBookmark,
    QuestionReport,
    ReferralRecord,
    ResourceProgress,
    SubscriptionTransaction,
    TutorialCentre,
    TutorEnquiry,
    TutorProfile,
)

PLAN_CONFIGS = [
    {
        'id': 'free',
        'name': 'Free',
        'priceNairaAnnual': 0,
        'priceLabel': '₦0',
        'examLimitLabel': '1 free full examination',
        'aiCreditsMonthly': 10,
    },
    {
        'id': 'basic',
        'name': 'Basic',
        'priceNairaAnnual': 1500,
        'priceLabel': '₦1,500 / year',
        'examLimitLabel': 'Increased exam access (20 mocks/month)',
        'aiCreditsMonthly': 80,
    },
    {
        'id': 'pro',
        'name': 'Pro',
        'priceNairaAnnual': 3000,
        'priceLabel': '₦3,000 / year',
        'examLimitLabel': 'Unlimited mock exams',
        'aiCreditsMonthly': 500,
    },
]


def _initials(name: str) -> str:
    parts = [p[0].upper() for p in name.strip().split() if p]
    return ''.join(parts[:2]) or 'ST'


def _ensure_referral_code(profile: Profile) -> str:
    if profile.referral_code:
        return profile.referral_code
    alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    for _ in range(10):
        code = 'LMB-' + ''.join(random.choice(alphabet) for _ in range(6))
        if not Profile.objects.filter(referral_code=code).exists():
            profile.referral_code = code
            profile.save(update_fields=['referral_code'])
            return code
    code = f'LMB-{profile.user_id:06d}'
    profile.referral_code = code
    profile.save(update_fields=['referral_code'])
    return code


def _free_usage_for(user: User) -> dict:
    today = date.today()
    cbt_used = ExamAttempt.objects.filter(user=user).count()
    ai_today_used = AIMessage.objects.filter(
        conversation__user=user,
        role='user',
        created_at__date=today,
    ).count()
    return {
        'cbtUsed': cbt_used,
        'cbtLimit': 3,
        'aiTodayUsed': ai_today_used,
        'aiDailyLimit': 1,
    }


def _serialize_user(user: User) -> dict:
    profile, _ = Profile.objects.get_or_create(user=user)
    if (user.is_staff or user.is_superuser) and profile.role != 'admin':
        profile.role = 'admin'
        profile.is_verified = True
        profile.onboarding_completed = True
        profile.save(update_fields=['role', 'is_verified', 'onboarding_completed'])
    ref_code = _ensure_referral_code(profile)
    full_name = f"{user.first_name} {user.last_name}".strip() or user.username
    if user.is_staff or user.is_superuser or profile.role == 'admin':
        role = 'admin'
    elif profile.role in ('tutor', 'centre'):
        role = profile.role
    else:
        role = 'student'
    return {
        'id': str(user.id),
        'fullName': full_name,
        'email': user.email or user.username,
        'role': role,
        'avatarInitials': _initials(full_name),
        'avatarUrl': profile.avatar_url or '',
        'school': profile.school or 'Lambda Scholar',
        'state': profile.state or 'Lagos',
        'examType': profile.exam_type,
        'examYear': profile.exam_year,
        'subjects': profile.subjects_json or ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        'targetScore': profile.target_score,
        'prepGoal': profile.prep_goal,
        'onboardingCompleted': profile.onboarding_completed,
        'emailVerified': profile.is_verified,
        'streakDays': profile.streak,
        'lastPracticeDate': profile.last_practice_date.isoformat() if profile.last_practice_date else None,
        'points': profile.total_xp,
        'questionsAttempted': profile.questions_attempted,
        'correctAnswers': profile.correct_answers,
        'planId': profile.plan_id,
        'aiCreditsUsed': profile.ai_credits_used,
        'aiCreditsLimit': profile.ai_credits_limit,
        'referralCode': ref_code,
        'partnerEarningsNaira': profile.partner_earnings_naira,
        'freeLimits': _free_usage_for(user),
        'createdAt': user.date_joined.isoformat(),
        'notifications': profile.notifications_json or {
            'dailyReminder': True,
            'leaderboardUpdates': True,
            'studyTips': True,
        },
    }


def _serialize_question(q: Question) -> dict:
    return {
        'id': str(q.id),
        'examType': q.exam_type,
        'year': q.year,
        'subject': q.subject,
        'topic': q.topic,
        'passage': q.passage or None,
        'formula': q.formula or None,
        'diagramLabel': q.diagram_label or None,
        'question': q.question_text,
        'options': q.options_json,
        'correctAnswer': q.correct_answer,
        'explanation': q.explanation,
        'difficulty': q.difficulty,
        'status': q.status,
        'isSample': q.is_sample,
    }


def _tokens_for(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def _is_admin(user: User) -> bool:
    if user.is_staff or user.is_superuser:
        return True
    profile = getattr(user, 'profile', None)
    return bool(profile and profile.role == 'admin')


# ─── HEALTH ──────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({
        'status': 'ok',
        'service': 'lambda-api',
        'version': '2.0',
        'questions_count': Question.objects.count(),
    })


# ─── AUTH & PROFILE ──────────────────────────────────────────────────────────
import secrets
from django.conf import settings
from django.core.mail import send_mail


def _generate_verification_code() -> str:
    return str(secrets.randbelow(900000) + 100000)


def _send_verification_email(user: User, code: str) -> tuple[bool, str]:
    """Send a 6-digit verification email via configured SMTP (or console in dev)."""
    subject = f'Your Lambda Verification Code: {code}'
    plain = (
        f'Hi {user.first_name or "Scholar"},\n\n'
        f'Welcome to Lambda! Use this 6-digit code to verify your email address:\n\n'
        f'    {code}\n\n'
        f'Or verify in the app at: {settings.FRONTEND_URL}/verify-email\n\n'
        f'If you did not create a Lambda account, you can safely ignore this email.\n\n'
        f'— The Lambda Team'
    )
    html = (
        f'<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;'
        f'border:1px solid #e5e7eb;border-radius:16px;background:#ffffff;color:#111827">'
        f'<h2 style="margin:0 0 8px;color:#4f46e5">Verify your Lambda email</h2>'
        f'<p style="font-size:14px;color:#4b5563">Hi {user.first_name or "Scholar"}, '
        f'enter this 6-digit code in Lambda to verify your account:</p>'
        f'<div style="margin:20px 0;padding:16px;text-align:center;font-size:32px;'
        f'font-weight:700;letter-spacing:8px;border-radius:12px;background:#f3f4f6;color:#111827">'
        f'{code}</div>'
        f'<p style="font-size:12px;color:#6b7280">If you did not sign up for Lambda, ignore this message.</p>'
        f'</div>'
    )
    try:
        send_mail(
            subject=subject,
            message=plain,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html,
            fail_silently=False,
        )
        return True, 'Verification code sent to your email.'
    except Exception as exc:
        return False, f'Could not send email right now ({exc.__class__.__name__}). Check Gmail SMTP settings.'


@api_view(['POST'])
@permission_classes([AllowAny])
def auth_register(request):
    full_name = (request.data.get('fullName') or '').strip()
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''

    if len(full_name) < 2:
        return Response({'error': 'Full name is required.'}, status=status.HTTP_400_BAD_REQUEST)
    if '@' not in email:
        return Response({'error': 'Valid email address is required.'}, status=status.HTTP_400_BAD_REQUEST)
    if len(password) < 6:
        return Response({'error': 'Password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(Q(email__iexact=email) | Q(username__iexact=email)).exists():
        return Response({'error': 'An account with this email already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    parts = full_name.split(' ', 1)
    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=parts[0],
        last_name=parts[1] if len(parts) > 1 else '',
    )
    code = _generate_verification_code()
    ref_by = str(request.data.get('referralCode') or '').strip().upper()[:24]
    raw_role = str(request.data.get('role') or 'student').strip().lower()
    assigned_role = raw_role if raw_role in ('student', 'tutor', 'centre') else 'student'
    Profile.objects.create(
        user=user,
        role=assigned_role,
        total_xp=100 if assigned_role == 'student' else 0,
        streak=1 if assigned_role == 'student' else 0,
        is_verified=False,
        verification_token=code,
        referred_by_code=ref_by,
        avatar_url=request.data.get('avatarUrl') or '',
        school=request.data.get('school') or 'Lambda Scholar',
        state=request.data.get('state') or 'Lagos',
        exam_type=request.data.get('examType') or 'JAMB',
        exam_year=int(request.data.get('examYear') or 2027),
        subjects_json=request.data.get('subjects') or ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        target_score=request.data.get('targetScore') or 300,
        prep_goal=request.data.get('prepGoal') or '',
        onboarding_completed=bool(request.data.get('onboardingCompleted', True)),
    )
    sent, mail_message = _send_verification_email(user, code)
    return Response({
        'user': _serialize_user(user),
        'tokens': _tokens_for(user),
        'verificationSent': sent,
        'verificationMessage': mail_message,
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def auth_verify_email(request):
    code = str(request.data.get('code') or '').strip()
    profile, _ = Profile.objects.get_or_create(user=request.user)
    if profile.is_verified:
        return Response({'verified': True, 'user': _serialize_user(request.user), 'message': 'Email already verified.'})
    if not code or len(code) != 6 or not code.isdigit():
        return Response({'error': 'Enter the 6-digit verification code from your email.'}, status=status.HTTP_400_BAD_REQUEST)
    if not profile.verification_token or profile.verification_token != code:
        return Response({'error': 'Invalid verification code. Please check your email or resend a new code.'}, status=status.HTTP_400_BAD_REQUEST)
    profile.is_verified = True
    profile.verification_token = ''
    profile.save(update_fields=['is_verified', 'verification_token'])
    return Response({'verified': True, 'user': _serialize_user(request.user), 'message': 'Email verified successfully!'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def auth_resend_verification(request):
    user = request.user
    profile, _ = Profile.objects.get_or_create(user=user)
    if profile.is_verified:
        return Response({'sent': False, 'message': 'Your email is already verified.'})
    code = _generate_verification_code()
    profile.verification_token = code
    profile.save(update_fields=['verification_token'])
    sent, mail_message = _send_verification_email(user, code)
    if not sent:
        return Response({'sent': False, 'error': mail_message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    return Response({'sent': True, 'message': mail_message})


@api_view(['POST'])
@permission_classes([AllowAny])
def auth_login(request):
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''
    user = authenticate(request, username=email, password=password)
    if not user:
        return Response({'error': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)
    return Response({'user': _serialize_user(user), 'tokens': _tokens_for(user)})


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def auth_me(request):
    user = request.user
    profile, _ = Profile.objects.get_or_create(user=user)
    if request.method == 'GET':
        return Response({'user': _serialize_user(user)})

    data = request.data
    if 'fullName' in data and str(data['fullName']).strip():
        parts = str(data['fullName']).strip().split(' ', 1)
        user.first_name = parts[0]
        user.last_name = parts[1] if len(parts) > 1 else ''
        user.save(update_fields=['first_name', 'last_name'])

    field_map = {
        'avatarUrl': 'avatar_url',
        'school': 'school',
        'state': 'state',
        'examType': 'exam_type',
        'examYear': 'exam_year',
        'subjects': 'subjects_json',
        'targetScore': 'target_score',
        'prepGoal': 'prep_goal',
        'onboardingCompleted': 'onboarding_completed',
        'emailVerified': 'is_verified',
        'notifications': 'notifications_json',
    }
    for api_key, model_key in field_map.items():
        if api_key in data:
            setattr(profile, model_key, data[api_key])
    profile.save()
    return Response({'user': _serialize_user(user)})


# ─── QUESTIONS, BOOKMARKS, REVISION, REPORTS ─────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def questions_list_create(request):
    if request.method == 'GET':
        qs = Question.objects.all().order_by('-created_at')
        if request.GET.get('includeDrafts') != 'true':
            qs = qs.filter(status='published')
        exam = request.GET.get('examType')
        subject = request.GET.get('subject')
        year = request.GET.get('year')
        search = request.GET.get('search', '').strip()
        if exam and exam != 'ALL':
            qs = qs.filter(exam_type=exam)
        if subject and subject != 'ALL':
            qs = qs.filter(subject=subject)
        if year and year != 'ALL':
            qs = qs.filter(year=int(year))
        if search:
            qs = qs.filter(
                Q(question_text__icontains=search)
                | Q(topic__icontains=search)
                | Q(subject__icontains=search)
                | Q(explanation__icontains=search)
            )
        total_count = qs.count()
        try:
            limit = int(request.GET.get('limit', 300))
        except (TypeError, ValueError):
            limit = 300
        limit = max(1, min(limit, 1000))

        # Always randomize for student reads (instant ID sampling across 14,000+ rows).
        # Keep deterministic newest-first order for Admin Console (includeDrafts=true).
        include_drafts = request.GET.get('includeDrafts') == 'true'
        force_recent = request.GET.get('order') == 'recent'
        should_randomize = request.GET.get('random') == 'true' or (not include_drafts and not force_recent)

        if should_randomize and total_count > 0:
            all_ids = list(qs.values_list('id', flat=True))
            chosen_ids = random.sample(all_ids, min(limit, len(all_ids)))
            id_map = {q.id: q for q in Question.objects.filter(id__in=chosen_ids)}
            ordered_questions = [id_map[i] for i in chosen_ids if i in id_map]
        else:
            ordered_questions = list(qs[:limit])

        return Response({
            'total': total_count,
            'questions': [_serialize_question(q) for q in ordered_questions],
        })

    if not request.user.is_authenticated or not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)

    d = request.data
    question_text = str(d.get('question') or '').strip()
    options = d.get('options') or []
    correct_answer = str(d.get('correctAnswer') or 'A').strip().upper()
    if not question_text:
        return Response({'error': 'Question prompt is required.'}, status=status.HTTP_400_BAD_REQUEST)
    if not isinstance(options, list) or len(options) < 2:
        return Response({'error': 'At least two answer options are required.'}, status=status.HTTP_400_BAD_REQUEST)
    if correct_answer not in ('A', 'B', 'C', 'D'):
        return Response({'error': 'Correct answer must be A, B, C, or D.'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        year = int(d.get('year', 2026))
    except (TypeError, ValueError):
        return Response({'error': 'Year must be a valid integer.'}, status=status.HTTP_400_BAD_REQUEST)

    q = Question.objects.create(
        exam_type=d.get('examType', 'JAMB'),
        year=year,
        subject=d.get('subject', 'Physics'),
        topic=d.get('topic', 'General'),
        passage=d.get('passage') or '',
        formula=d.get('formula') or '',
        diagram_label=d.get('diagramLabel') or '',
        question_text=question_text,
        options_json=options,
        correct_answer=correct_answer,
        explanation=d.get('explanation', ''),
        difficulty=d.get('difficulty', 'medium'),
        status=d.get('status', 'published'),
        is_sample=bool(d.get('isSample', False)),
    )
    return Response({'question': _serialize_question(q)}, status=status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def question_detail(request, pk: int):
    if not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)
    q = get_object_or_404(Question, pk=pk)
    if request.method == 'DELETE':
        q.delete()
        return Response({'deleted': True})

    d = request.data
    if 'status' in d:
        q.status = d['status']
    if 'question' in d:
        q.question_text = d['question']
    if 'explanation' in d:
        q.explanation = d['explanation']
    if 'correctAnswer' in d:
        q.correct_answer = d['correctAnswer']
    q.save()
    return Response({'question': _serialize_question(q)})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def bookmarks_list(request):
    kind = request.GET.get('kind', 'bookmark')
    ids = list(
        QuestionBookmark.objects.filter(user=request.user, kind=kind).values_list('question_id', flat=True)
    )
    return Response({'questionIds': [str(i) for i in ids]})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def bookmarks_toggle(request):
    kind = request.data.get('kind', 'bookmark')
    question_id = request.data.get('questionId')
    q = get_object_or_404(Question, pk=question_id)
    existing = QuestionBookmark.objects.filter(user=request.user, question=q, kind=kind).first()
    if existing:
        existing.delete()
    else:
        QuestionBookmark.objects.create(user=request.user, question=q, kind=kind)
    ids = list(
        QuestionBookmark.objects.filter(user=request.user, kind=kind).values_list('question_id', flat=True)
    )
    return Response({'questionIds': [str(i) for i in ids]})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def question_report(request):
    q = get_object_or_404(Question, pk=request.data.get('questionId'))
    report = QuestionReport.objects.create(
        user=request.user,
        question=q,
        reason=str(request.data.get('reason', 'Flagged by student')).strip(),
    )
    return Response({'id': str(report.id), 'status': 'recorded'}, status=status.HTTP_201_CREATED)


# ─── EXAM ATTEMPTS ───────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def exam_attempts(request):
    if request.method == 'GET':
        items = ExamAttempt.objects.filter(user=request.user)[:50]
        return Response({
            'attempts': [
                {
                    'id': str(a.id),
                    'examType': a.exam_type,
                    'subjects': a.subjects_json,
                    'totalQuestions': a.total_questions,
                    'answeredCount': a.answered_count,
                    'correctCount': a.correct_count,
                    'score': a.score,
                    'maxScore': a.max_score,
                    'percentage': a.percentage,
                    'durationSeconds': a.duration_seconds,
                    'completedAt': a.completed_at.isoformat(),
                    'subjectBreakdown': a.subject_breakdown_json,
                    'answers': a.answers_json,
                    'questionIds': a.question_ids_json,
                }
                for a in items
            ]
        })

    profile, _ = Profile.objects.get_or_create(user=request.user)
    if profile.plan_id == 'free' and not _is_admin(request.user):
        cbt_used = ExamAttempt.objects.filter(user=request.user).count()
        if cbt_used >= 3:
            return Response(
                {
                    'error': 'Free plan limit reached (3/3 CBT practice exams). Upgrade to Basic or Pro for unlimited mocks.',
                    'code': 'CBT_LIMIT_REACHED',
                },
                status=status.HTTP_403_FORBIDDEN,
            )

    d = request.data
    attempt = ExamAttempt.objects.create(
        user=request.user,
        exam_type=d.get('examType', 'JAMB'),
        subjects_json=d.get('subjects', []),
        total_questions=int(d.get('totalQuestions', 0)),
        answered_count=int(d.get('answeredCount', 0)),
        correct_count=int(d.get('correctCount', 0)),
        score=int(d.get('score', 0)),
        max_score=int(d.get('maxScore', 100)),
        percentage=int(d.get('percentage', 0)),
        duration_seconds=int(d.get('durationSeconds', 0)),
        subject_breakdown_json=d.get('subjectBreakdown', []),
        answers_json=d.get('answers', {}),
        question_ids_json=d.get('questionIds', []),
    )
    profile.questions_attempted += attempt.answered_count
    profile.correct_answers += attempt.correct_count
    profile.total_xp += max(25, attempt.correct_count * 15)
    today = date.today()
    if profile.last_practice_date != today:
        if profile.last_practice_date and (today - profile.last_practice_date).days == 1:
            profile.streak += 1
        else:
            profile.streak = 1
        profile.last_practice_date = today
    profile.save()
    return Response({'id': str(attempt.id), 'user': _serialize_user(request.user)}, status=status.HTTP_201_CREATED)


# ─── LEADERBOARD ─────────────────────────────────────────────────────────────
def _students_qs():
    """Return Profile queryset containing ONLY real students (never admins/staff/superusers/tutors/centres)."""
    return Profile.objects.select_related('user').filter(role='student').exclude(
        Q(user__is_superuser=True) | Q(user__is_staff=True)
    )


@api_view(['GET'])
@permission_classes([AllowAny])
def leaderboard_list(request):
    profiles = _students_qs().order_by('-total_xp')[:30]
    entries = []
    for p in profiles:
        name = f"{p.user.first_name} {p.user.last_name}".strip() or p.user.username
        avg = round((p.correct_answers / p.questions_attempted) * 100) if p.questions_attempted > 0 else 0
        entries.append({
            'id': str(p.user.id),
            'name': name,
            'initials': _initials(name),
            'avatarUrl': p.avatar_url or '',
            'school': p.school or 'Lambda Scholar',
            'state': p.state or 'Nigeria',
            'examType': p.exam_type,
            'points': p.total_xp,
            'streakDays': p.streak,
            'avgScore': avg,
            'badges': ['Active Learner'] + (['Streak 7+'] if p.streak >= 7 else []),
            'isCurrentUser': request.user.is_authenticated and p.user.id == request.user.id,
        })
    return Response({'entries': entries})


# ─── AI ASSISTANT ────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def ai_conversations(request):
    if request.method == 'GET':
        convs = AIConversation.objects.filter(user=request.user).prefetch_related('messages')
        return Response({
            'conversations': [
                {
                    'id': str(c.id),
                    'title': c.title,
                    'subject': c.subject,
                    'topic': c.topic,
                    'updatedAt': c.updated_at.strftime('%b %d, %H:%M'),
                    'messages': [
                        {
                            'id': str(m.id),
                            'role': m.role,
                            'content': m.content,
                            'responseType': m.response_type or None,
                            'formula': m.formula or None,
                            'steps': m.steps_json,
                            'followUps': m.follow_ups_json,
                            'timestamp': m.created_at.strftime('%H:%M'),
                        }
                        for m in c.messages.all()
                    ],
                }
                for c in convs
            ]
        })

    subject = request.data.get('subject', 'Physics')
    topic = request.data.get('topic', 'General')
    conv = AIConversation.objects.create(
        user=request.user,
        title=request.data.get('title') or f"{subject} — {topic}",
        subject=subject,
        topic=topic,
    )
    AIMessage.objects.create(
        conversation=conv,
        role='assistant',
        response_type='study-recommendation',
        content=f"Started a study session for **{subject} ({topic})**. Ask for explanations, formulas, or practice drills.",
        follow_ups_json=[f"Explain {topic} step by step", f"Quiz me on {topic}"],
    )
    return Response({'id': str(conv.id)}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_reply(request, conv_id: int):
    conv = get_object_or_404(AIConversation, pk=conv_id, user=request.user)
    prompt = (request.data.get('prompt') or '').strip()
    if not prompt:
        return Response({'error': 'Prompt cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

    profile, _ = Profile.objects.get_or_create(user=request.user)
    if profile.plan_id == 'free' and not _is_admin(request.user):
        today_used = AIMessage.objects.filter(
            conversation__user=request.user,
            role='user',
            created_at__date=date.today(),
        ).count()
        if today_used >= 1:
            return Response(
                {
                    'error': 'Free plan allows 1 AI question per day. Upgrade to Basic or Pro for more daily study help.',
                    'code': 'AI_DAILY_LIMIT',
                },
                status=status.HTTP_403_FORBIDDEN,
            )

    AIMessage.objects.create(conversation=conv, role='user', content=prompt)
    lower = prompt.lower()

    r_type = 'step-by-step'
    content = ''
    formula = ''
    steps = []
    follow_ups = [f"Quiz me on {conv.topic}", f"Summarize {conv.topic} in 3 points"]

    gemini_key = os.getenv('GEMINI_API_KEY', '').strip()
    if gemini_key:
        try:
            sys_prompt = (
                f"You are Lambda AI, an expert Nigerian examination tutor for {conv.subject} (Topic: {conv.topic}). "
                "Respond in JSON with keys: responseType ('explanation'|'step-by-step'|'revision-notes'|'practice-question'), "
                "content (clear student-friendly answer), formula (string or empty), steps (array of 3-4 short strings), "
                "followUps (array of 2-3 short follow-up prompts)."
            )
            g_res = requests.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}",
                json={
                    "contents": [{"parts": [{"text": f"{sys_prompt}\n\nStudent question: {prompt}"}]}],
                    "generationConfig": {"responseMimeType": "application/json"},
                },
                timeout=20,
            )
            if g_res.status_code == 200:
                raw_text = (
                    g_res.json()
                    .get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                )
                parsed = json.loads(raw_text)
                r_type = parsed.get("responseType") or r_type
                content = parsed.get("content") or ""
                formula = parsed.get("formula") or ""
                steps = parsed.get("steps") or []
                follow_ups = parsed.get("followUps") or follow_ups
        except Exception:
            content = ''

    if not content:
        if 'question' in lower or 'quiz' in lower or 'practice' in lower:
            r_type = 'practice-question'
            content = (
                f"Here is a {conv.subject} ({conv.topic}) checkpoint:\n\n"
                f"Identify the governing rule in {conv.topic}, verify all SI units, and eliminate distractors before locking in your option."
            )
            steps = [
                f"Read the {conv.topic} stem carefully and list known values.",
                "Match the question to its core principle or equation.",
                "Double-check signs, powers of ten, and unit conversions.",
            ]
        elif 'summary' in lower or 'summarize' in lower or 'notes' in lower:
            r_type = 'revision-notes'
            content = f"High-yield revision notes for **{conv.subject} — {conv.topic}**:"
            steps = [
                f"Master the core definitions and laws under {conv.topic}.",
                "Practice 5–10 timed objective items immediately after reading.",
                "Bookmark missed questions to revisit 48 hours later.",
            ]
        else:
            r_type = 'step-by-step'
            content = (
                f"Here is a structured breakdown for **{conv.subject} ({conv.topic})** "
                f"addressing your question: \"{prompt[:120]}\""
            )
            formula = 'V = I × R   |   v = u + at' if conv.subject == 'Physics' else ('PV = nRT' if conv.subject == 'Chemistry' else '')
            steps = [
                f"Break the problem down into what {conv.topic} principle applies.",
                "Substitute known quantities carefully with consistent units.",
                "Verify whether your result is physically or logically reasonable.",
            ]

    reply_msg = AIMessage.objects.create(
        conversation=conv,
        role='assistant',
        response_type=r_type,
        content=content,
        formula=formula,
        steps_json=steps,
        follow_ups_json=follow_ups,
    )
    profile, _ = Profile.objects.get_or_create(user=request.user)
    profile.ai_credits_used = min(profile.ai_credits_limit, profile.ai_credits_used + 1)
    profile.save(update_fields=['ai_credits_used'])
    return Response({
        'reply': {
            'id': str(reply_msg.id),
            'role': 'assistant',
            'content': reply_msg.content,
            'responseType': reply_msg.response_type,
            'formula': reply_msg.formula or None,
            'steps': reply_msg.steps_json,
            'followUps': reply_msg.follow_ups_json,
            'timestamp': reply_msg.created_at.strftime('%H:%M'),
        },
        'aiCreditsUsed': profile.ai_credits_used,
    })


# ─── MESSAGING ───────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def messages_threads(request):
    admin_peers = list(
        User.objects.exclude(id=request.user.id)
        .filter(Q(is_superuser=True) | Q(is_staff=True) | Q(profile__role='admin'))
        .select_related('profile')
        .distinct()[:3]
    )
    admin_ids = {u.id for u in admin_peers}
    other_peers = list(
        User.objects.exclude(id=request.user.id)
        .exclude(id__in=admin_ids)
        .select_related('profile')[:20]
    )
    peers = admin_peers + other_peers
    threads = []
    for peer in peers:
        msgs = DirectMessage.objects.filter(
            Q(sender=request.user, recipient=peer) | Q(sender=peer, recipient=request.user)
        ).order_by('created_at')
        profile = getattr(peer, 'profile', None)
        peer_is_admin = _is_admin(peer)
        if peer_is_admin and not _is_admin(request.user):
            display_name = 'Support for Lambda'
            display_initials = 'SL'
            display_avatar = ''
            display_exam = 'Support'
            display_school = 'Report bugs, pitch ideas & share feedback'
        else:
            display_name = f"{peer.first_name} {peer.last_name}".strip() or peer.username
            display_initials = _initials(display_name)
            display_avatar = profile.avatar_url if profile else ''
            display_exam = profile.exam_type if profile else 'JAMB'
            display_school = profile.school if profile else 'Lambda Scholar'

        threads.append({
            'id': str(peer.id),
            'participant': {
                'id': str(peer.id),
                'name': display_name,
                'initials': display_initials,
                'avatarUrl': display_avatar,
                'examType': display_exam,
                'school': display_school,
                'online': True,
            },
            'unreadCount': msgs.filter(sender=peer, is_read=False).count(),
            'lastMessageAt': msgs.last().created_at.strftime('%H:%M') if msgs.exists() else ('Always here' if peer_is_admin and not _is_admin(request.user) else 'New'),
            'messages': [
                {
                    'id': str(m.id),
                    'senderId': 'me' if m.sender_id == request.user.id else str(m.sender_id),
                    'text': m.text,
                    'attachmentName': m.attachment_name or None,
                    'replyToId': m.reply_to_id or None,
                    'replyPreview': m.reply_preview or None,
                    'reactions': m.reactions_json or {},
                    'isRead': m.is_read,
                    'timestamp': m.created_at.strftime('%H:%M'),
                }
                for m in msgs
            ],
        })
    # Pin "Support for Lambda" at the top for students/tutors/centres
    threads.sort(key=lambda t: 0 if t['participant']['name'] == 'Support for Lambda' else 1)
    return Response({'conversations': threads})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def messages_send(request, recipient_id: int):
    recipient = get_object_or_404(User, pk=recipient_id)
    text = (request.data.get('text') or '').strip()
    if not text:
        return Response({'error': 'Message text is required.'}, status=status.HTTP_400_BAD_REQUEST)
    msg = DirectMessage.objects.create(
        sender=request.user,
        recipient=recipient,
        text=text,
        attachment_name=(request.data.get('attachmentName') or '')[:200],
        reply_to_id=str(request.data.get('replyToId') or '')[:40],
        reply_preview=str(request.data.get('replyPreview') or '')[:240],
    )
    return Response({
        'id': str(msg.id),
        'senderId': 'me',
        'text': msg.text,
        'attachmentName': msg.attachment_name or None,
        'replyToId': msg.reply_to_id or None,
        'replyPreview': msg.reply_preview or None,
        'reactions': msg.reactions_json or {},
        'isRead': msg.is_read,
        'timestamp': msg.created_at.strftime('%H:%M'),
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def messages_react(request, message_id: int):
    msg = get_object_or_404(DirectMessage, pk=message_id)
    emoji = str(request.data.get('emoji') or '').strip()[:8]
    if not emoji:
        return Response({'error': 'Emoji required.'}, status=status.HTTP_400_BAD_REQUEST)
    reactions = dict(msg.reactions_json or {})
    uid = str(request.user.id)
    users = list(reactions.get(emoji, []))
    if uid in users:
        users.remove(uid)
    else:
        users.append(uid)
    if users:
        reactions[emoji] = users
    else:
        reactions.pop(emoji, None)
    msg.reactions_json = reactions
    msg.save(update_fields=['reactions_json'])
    return Response({'id': str(msg.id), 'reactions': reactions})


# ─── LIBRARY ─────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([AllowAny])
def library_list(request):
    resources = LibraryResource.objects.all().order_by('-updated_at')
    progress_map = {}
    if request.user.is_authenticated:
        progress_map = {
            rp.resource_id: rp.progress_percent
            for rp in ResourceProgress.objects.filter(user=request.user)
        }
    return Response({
        'resources': [
            {
                'id': str(r.id),
                'title': r.title,
                'category': r.category,
                'subject': r.subject,
                'examType': r.exam_type,
                'pages': r.pages,
                'readTime': r.read_time,
                'progressPercent': progress_map.get(r.id, 0),
                'summary': r.summary,
                'contentPreview': r.content_preview_json,
                'isSample': r.is_sample,
                'updatedAt': r.updated_at.strftime('%b %d, %Y'),
            }
            for r in resources
        ]
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def library_progress(request, resource_id: int):
    res = get_object_or_404(LibraryResource, pk=resource_id)
    pct = max(0, min(100, int(request.data.get('progressPercent', 0))))
    rp, _ = ResourceProgress.objects.update_or_create(
        user=request.user,
        resource=res,
        defaults={'progress_percent': pct},
    )
    return Response({'resourceId': str(res.id), 'progressPercent': rp.progress_percent})


# ─── TUTORS & CENTRES ────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([AllowAny])
def tutors_list(request):
    tutors = TutorProfile.objects.all()
    centres = TutorialCentre.objects.all()
    return Response({
        'tutors': [
            {
                'id': str(t.id),
                'name': t.name,
                'initials': _initials(t.name),
                'subjects': t.subjects_json,
                'location': t.location,
                'mode': t.mode,
                'experienceYears': t.experience_years,
                'hourlyRateNaira': t.hourly_rate_naira,
                'qualifications': t.qualifications,
                'rating': t.rating,
                'sessionsCompleted': t.sessions_completed,
                'bio': t.bio,
                'isMockProfile': t.is_mock_profile,
            }
            for t in tutors
        ],
        'centres': [
            {
                'id': str(c.id),
                'name': c.name,
                'location': c.location,
                'subjectsOffered': c.subjects_offered_json,
                'contactLabel': c.contact_label,
                'schedule': c.schedule,
                'description': c.description,
                'isMockProfile': c.is_mock_profile,
            }
            for c in centres
        ],
    })


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def tutor_enquiries(request):
    if request.method == 'GET':
        items = TutorEnquiry.objects.filter(user=request.user)
        return Response({
            'enquiries': [
                {
                    'id': str(e.id),
                    'targetName': e.target_name,
                    'targetType': e.target_type,
                    'subject': e.subject,
                    'message': e.message,
                    'status': e.status,
                    'createdAt': e.created_at.strftime('%Y-%m-%d'),
                }
                for e in items
            ]
        })

    d = request.data
    enq = TutorEnquiry.objects.create(
        user=request.user,
        target_name=d.get('targetName', ''),
        target_type=d.get('targetType', 'tutor'),
        subject=d.get('subject', ''),
        message=d.get('message', ''),
    )
    return Response({'id': str(enq.id), 'status': enq.status}, status=status.HTTP_201_CREATED)


# ─── SUBSCRIPTIONS (SIMULATED) ───────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([AllowAny])
def subscription_plans(request):
    return Response({'plans': PLAN_CONFIGS})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def subscription_transactions(request):
    txs = SubscriptionTransaction.objects.filter(user=request.user)
    return Response({
        'transactions': [
            {
                'id': str(t.id),
                'planId': t.plan_id,
                'planName': t.plan_name,
                'amountNaira': t.amount_naira,
                'status': t.status,
                'reference': t.reference,
                'createdAt': t.created_at.strftime('%Y-%m-%d %H:%M'),
            }
            for t in txs
        ]
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def subscription_checkout(request):
    plan_id = request.data.get('planId', 'free')
    simulate_failure = bool(request.data.get('simulateFailure', False))
    plan = next((p for p in PLAN_CONFIGS if p['id'] == plan_id), PLAN_CONFIGS[0])
    ref = f"LMB-{random.randint(100000, 999999)}"
    tx = SubscriptionTransaction.objects.create(
        user=request.user,
        plan_id=plan['id'],
        plan_name=plan['name'],
        amount_naira=plan['priceNairaAnnual'],
        status='failed' if simulate_failure else 'success',
        reference=ref,
    )
    if not simulate_failure:
        profile, _ = Profile.objects.get_or_create(user=request.user)
        profile.plan_id = plan['id']
        profile.ai_credits_limit = plan['aiCreditsMonthly']
        profile.save(update_fields=['plan_id', 'ai_credits_limit'])

        # Credit referring tutor/tutorial centre ₦500 per referred paid student
        if plan['id'] in ('basic', 'pro') and profile.referred_by_code:
            partner_profile = Profile.objects.filter(referral_code=profile.referred_by_code).exclude(user=request.user).first()
            if partner_profile:
                _, created = ReferralRecord.objects.get_or_create(
                    partner=partner_profile.user,
                    student=request.user,
                    defaults={'plan_id': plan['id'], 'commission_naira': 500, 'status': 'pending'},
                )
                if created:
                    partner_profile.partner_earnings_naira += 500
                    partner_profile.save(update_fields=['partner_earnings_naira'])
    return Response({
        'transaction': {
            'id': str(tx.id),
            'planId': tx.plan_id,
            'planName': tx.plan_name,
            'amountNaira': tx.amount_naira,
            'status': tx.status,
            'reference': tx.reference,
            'createdAt': tx.created_at.strftime('%Y-%m-%d %H:%M'),
        },
        'user': _serialize_user(request.user),
    })


# ─── TUTOR / TUTORIAL CENTRE PARTNER DASHBOARD (₦500 / PAID STUDENT) ───────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def partner_dashboard(request):
    profile, _ = Profile.objects.get_or_create(user=request.user)
    code = _ensure_referral_code(profile)
    origin = os.getenv('FRONTEND_URL', 'https://lambda-wheat.vercel.app').rstrip('/')
    referral_link = f'{origin}/signup?ref={code}'

    referred_profiles = Profile.objects.select_related('user').filter(referred_by_code=code).exclude(user=request.user)
    paid_records = ReferralRecord.objects.select_related('student').filter(partner=request.user)
    paid_map = {r.student_id: r for r in paid_records}

    total_earned = sum(r.commission_naira for r in paid_records)
    pending_payout = sum(r.commission_naira for r in paid_records if r.status == 'pending')

    rows = []
    for sp in referred_profiles.order_by('-user__date_joined'):
        rec = paid_map.get(sp.user_id)
        rows.append({
            'id': str(sp.user_id),
            'name': f"{sp.user.first_name} {sp.user.last_name}".strip() or sp.user.username,
            'planId': sp.plan_id,
            'joinedAt': sp.user.date_joined.strftime('%Y-%m-%d'),
            'paid': rec is not None,
            'commissionNaira': rec.commission_naira if rec else 0,
            'payoutStatus': rec.status if rec else 'Free',
        })

    # Affiliation info: Tutor sees linked centre; Centre sees affiliated tutors roster
    affiliated_centre_data = None
    if profile.role == 'tutor' and profile.affiliated_centre:
        cp = getattr(profile.affiliated_centre, 'profile', None)
        affiliated_centre_data = {
            'id': str(profile.affiliated_centre_id),
            'name': (cp.school if cp and cp.school else profile.affiliated_centre.get_full_name()) or profile.affiliated_centre.username,
            'state': cp.state if cp else '',
            'code': cp.referral_code if cp else '',
            'status': profile.affiliation_status,
        }

    affiliated_tutors_data = []
    if profile.role == 'centre':
        t_profiles = Profile.objects.select_related('user').filter(
            affiliated_centre=request.user, role='tutor'
        ).order_by('-user__date_joined')
        for tp in t_profiles:
            affiliated_tutors_data.append({
                'id': str(tp.user_id),
                'name': tp.user.get_full_name() or tp.user.username,
                'email': tp.user.email or tp.user.username,
                'subjects': tp.subjects_json or [],
                'specialty': tp.school or 'Private Tutor',
                'status': tp.affiliation_status,
            })

    return Response({
        'referralCode': code,
        'referralLink': referral_link,
        'commissionPerStudent': 500,
        'totalReferred': referred_profiles.count(),
        'paidConversions': paid_records.count(),
        'totalEarnedNaira': total_earned,
        'pendingPayoutNaira': pending_payout,
        'referrals': rows,
        'affiliatedCentre': affiliated_centre_data,
        'affiliatedTutors': affiliated_tutors_data,
        'liveClass': {
            'url': profile.live_class_url or '',
            'title': profile.live_class_title or '',
            'schedule': profile.live_class_schedule or '',
        },
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def partner_centres_list(request):
    centres = Profile.objects.select_related('user').filter(role='centre').order_by('school')
    return Response({
        'centres': [
            {
                'id': str(cp.user_id),
                'name': cp.school or cp.user.get_full_name() or cp.user.username,
                'state': cp.state or 'Nigeria',
                'code': _ensure_referral_code(cp),
                'subjects': cp.subjects_json or [],
            }
            for cp in centres
        ]
    })


@api_view(['POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def partner_affiliate(request):
    profile, _ = Profile.objects.get_or_create(user=request.user)
    if request.method == 'DELETE':
        profile.affiliated_centre = None
        profile.affiliation_status = 'none'
        profile.save(update_fields=['affiliated_centre', 'affiliation_status'])
        return Response({'status': 'none'})

    centre_code = str(request.data.get('centreCode') or '').strip().upper()
    centre_id = str(request.data.get('centreId') or '').strip()
    target = None
    if centre_id.isdigit():
        target = Profile.objects.select_related('user').filter(user_id=int(centre_id), role='centre').first()
    elif centre_code:
        target = Profile.objects.select_related('user').filter(referral_code=centre_code, role='centre').first()

    if not target:
        return Response({'error': 'No Tutorial Centre found with that code or selection.'}, status=status.HTTP_404_NOT_FOUND)
    if target.user_id == request.user.id:
        return Response({'error': 'You cannot link your account to itself.'}, status=status.HTTP_400_BAD_REQUEST)

    profile.affiliated_centre = target.user
    profile.affiliation_status = 'pending'
    profile.save(update_fields=['affiliated_centre', 'affiliation_status'])
    return Response({
        'status': 'pending',
        'centre': {
            'id': str(target.user_id),
            'name': target.school or target.user.get_full_name() or target.user.username,
            'state': target.state or 'Nigeria',
            'code': target.referral_code,
            'status': 'pending',
        },
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def partner_affiliate_manage(request, tutor_id: int):
    tp = Profile.objects.select_related('user').filter(
        user_id=tutor_id,
        affiliated_centre=request.user,
        role='tutor',
    ).first()
    if not tp:
        return Response({'error': 'Affiliated tutor not found.'}, status=status.HTTP_404_NOT_FOUND)
    action = str(request.data.get('action') or '').strip().lower()
    if action == 'approve':
        tp.affiliation_status = 'approved'
        tp.save(update_fields=['affiliation_status'])
        return Response({'id': str(tp.user_id), 'status': 'approved'})
    if action == 'remove':
        tp.affiliated_centre = None
        tp.affiliation_status = 'none'
        tp.save(update_fields=['affiliated_centre', 'affiliation_status'])
        return Response({'id': str(tp.user_id), 'status': 'none'})
    return Response({'error': 'Action must be "approve" or "remove".'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def partner_live_class(request):
    profile, _ = Profile.objects.get_or_create(user=request.user)
    url = str(request.data.get('url') or '').strip()
    if url and not (url.startswith('http://') or url.startswith('https://')):
        url = f'https://{url}'
    profile.live_class_url = url[:300]
    profile.live_class_title = str(request.data.get('title') or '').strip()[:160]
    profile.live_class_schedule = str(request.data.get('schedule') or '').strip()[:120]
    profile.save(update_fields=['live_class_url', 'live_class_title', 'live_class_schedule'])
    return Response({
        'liveClass': {
            'url': profile.live_class_url,
            'title': profile.live_class_title,
            'schedule': profile.live_class_schedule,
        }
    })


# ─── ADMIN PORTAL ────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_overview(request):
    if not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)

    students = _students_qs()
    student_users = User.objects.filter(id__in=students.values_list('user_id', flat=True))
    now = timezone.now()
    today = now.date()
    week_ago = today - timedelta(days=6)
    month_ago = today - timedelta(days=29)

    successful_txs = SubscriptionTransaction.objects.filter(status='success')
    revenue = sum(t.amount_naira for t in successful_txs)

    # Real DAU / WAU / MAU from exam attempts, last login, or signup date
    def _active_user_ids_between(start_date, end_date):
        ids = set()
        ids.update(
            student_users.filter(date_joined__date__gte=start_date, date_joined__date__lte=end_date).values_list('id', flat=True)
        )
        ids.update(
            student_users.filter(last_login__date__gte=start_date, last_login__date__lte=end_date).values_list('id', flat=True)
        )
        ids.update(
            ExamAttempt.objects.filter(
                user__in=student_users,
                completed_at__date__gte=start_date,
                completed_at__date__lte=end_date,
            ).values_list('user_id', flat=True)
        )
        ids.update(
            DirectMessage.objects.filter(
                sender__in=student_users,
                created_at__date__gte=start_date,
                created_at__date__lte=end_date,
            ).values_list('sender_id', flat=True)
        )
        return ids

    dau = len(_active_user_ids_between(today, today))
    wau = len(_active_user_ids_between(week_ago, today))
    mau = len(_active_user_ids_between(month_ago, today))

    new_today = student_users.filter(date_joined__date=today).count()
    new_week = student_users.filter(date_joined__date__gte=week_ago).count()
    new_month = student_users.filter(date_joined__date__gte=month_ago).count()

    total_students = students.count()
    paid_count = students.exclude(plan_id='free').count()
    conversion_rate = round((paid_count / total_students) * 100, 1) if total_students else 0.0

    # 14-day series for line charts
    daily_growth = []
    start_14 = today - timedelta(days=13)
    running_total = student_users.filter(date_joined__date__lt=start_14).count()
    for offset in range(14):
        d = start_14 + timedelta(days=offset)
        new_count = student_users.filter(date_joined__date=d).count()
        running_total += new_count
        active_count = len(_active_user_ids_between(d, d))
        day_rev = sum(t.amount_naira for t in successful_txs.filter(created_at__date=d))
        daily_growth.append({
            'date': d.isoformat(),
            'label': d.strftime('%b %d'),
            'newUsers': new_count,
            'totalUsers': running_total,
            'activeUsers': active_count,
            'revenue': day_rev,
        })

    plan_breakdown = {
        'free': students.filter(plan_id='free').count(),
        'basic': students.filter(plan_id='basic').count(),
        'pro': students.filter(plan_id='pro').count(),
    }

    return Response({
        'totalQuestions': Question.objects.count(),
        'publishedQuestions': Question.objects.filter(status='published').count(),
        'totalStudents': total_students,
        'totalAdmins': Profile.objects.filter(Q(role='admin') | Q(user__is_superuser=True) | Q(user__is_staff=True)).count(),
        'totalAttempts': ExamAttempt.objects.filter(user__in=student_users).count(),
        'mockRevenueNaira': revenue,
        'dau': dau,
        'wau': wau,
        'mau': mau,
        'newUsersToday': new_today,
        'newUsersWeek': new_week,
        'newUsersMonth': new_month,
        'paidSubscribers': paid_count,
        'conversionRate': conversion_rate,
        'openReports': QuestionReport.objects.filter(resolved=False).count(),
        'totalReports': QuestionReport.objects.count(),
        'dailyGrowth': daily_growth,
        'planBreakdown': plan_breakdown,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_students(request):
    if not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)
    profiles = _students_qs().order_by('-user__date_joined')
    return Response({
        'students': [
            {
                'id': str(p.user.id),
                'name': f"{p.user.first_name} {p.user.last_name}".strip() or p.user.username,
                'email': p.user.email or p.user.username,
                'examType': p.exam_type,
                'planId': p.plan_id,
                'attempts': p.user.exam_attempts.count(),
                'avgScore': round((p.correct_answers / p.questions_attempted) * 100) if p.questions_attempted else 0,
                'streakDays': p.streak,
                'verified': p.is_verified,
                'joinedAt': p.user.date_joined.strftime('%Y-%m-%d'),
                'status': 'Active' if p.user.is_active else 'Paused',
            }
            for p in profiles
        ]
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_reports_list(request):
    if not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)
    reports = QuestionReport.objects.select_related('user', 'question').order_by('resolved', '-created_at')[:100]
    return Response({
        'reports': [
            {
                'id': str(r.id),
                'questionId': str(r.question_id),
                'questionSubject': r.question.subject if r.question else 'General',
                'questionText': (r.question.question_text[:120] if r.question else ''),
                'reporter': (r.user.email or r.user.username) if r.user else 'Anonymous',
                'reason': r.reason,
                'resolved': r.resolved,
                'createdAt': r.created_at.strftime('%Y-%m-%d %H:%M'),
            }
            for r in reports
        ]
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def admin_report_toggle(request, pk: int):
    if not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)
    report = get_object_or_404(QuestionReport, pk=pk)
    if 'resolved' in request.data:
        report.resolved = bool(request.data['resolved'])
    else:
        report.resolved = not report.resolved
    report.save(update_fields=['resolved'])
    return Response({'id': str(report.id), 'resolved': report.resolved})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_export_csv(request):
    if not _is_admin(request.user):
        return Response({'error': 'Admin permission required.'}, status=status.HTTP_403_FORBIDDEN)
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="lambda-questions.csv"'
    writer = csv.writer(response)
    writer.writerow(['id', 'examType', 'year', 'subject', 'topic', 'question', 'correctAnswer', 'difficulty', 'status'])
    for q in Question.objects.all():
        writer.writerow([q.id, q.exam_type, q.year, q.subject, q.topic, q.question_text, q.correct_answer, q.difficulty, q.status])
    return response
