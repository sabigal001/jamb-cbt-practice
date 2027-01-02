from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('tutor', 'Tutor'),
        ('centre', 'Tutorial Centre'),
        ('admin', 'Admin'),
    ]
    PLAN_CHOICES = [
        ('free', 'Free'),
        ('basic', 'Basic'),
        ('pro', 'Pro'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    is_verified = models.BooleanField(default=False)
    verification_token = models.CharField(max_length=100, blank=True, null=True)
    # Legacy subject scores (kept for backward compatibility)
    biology_score = models.IntegerField(default=0)
    chemistry_score = models.IntegerField(default=0)
    physics_score = models.IntegerField(default=0)
    english_score = models.IntegerField(default=0)
    mathematics_score = models.IntegerField(default=0)
    economics_score = models.IntegerField(default=0)
    government_score = models.IntegerField(default=0)
    literature_score = models.IntegerField(default=0)
    total_xp = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    last_practice_date = models.DateField(null=True, blank=True)

    # V2 Platform fields
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    school = models.CharField(max_length=160, blank=True, default='')
    state = models.CharField(max_length=80, blank=True, default='Lagos')
    exam_type = models.CharField(max_length=20, default='JAMB')
    exam_year = models.IntegerField(default=2027)
    subjects_json = models.JSONField(default=list, blank=True)
    target_score = models.IntegerField(null=True, blank=True, default=300)
    prep_goal = models.CharField(max_length=200, blank=True, default='')
    onboarding_completed = models.BooleanField(default=False)
    avatar_url = models.TextField(blank=True, default='')
    questions_attempted = models.IntegerField(default=0)
    correct_answers = models.IntegerField(default=0)
    plan_id = models.CharField(max_length=20, choices=PLAN_CHOICES, default='free')
    ai_credits_used = models.IntegerField(default=0)
    ai_credits_limit = models.IntegerField(default=10)
    notifications_json = models.JSONField(
        default=dict,
        blank=True,
    )
    # Tutor / Tutorial Partner referral fields
    referral_code = models.CharField(max_length=24, blank=True, default='', db_index=True)
    referred_by_code = models.CharField(max_length=24, blank=True, default='')
    partner_earnings_naira = models.IntegerField(default=0)
    # Tutor <-> Tutorial Centre affiliation & online classroom fields
    affiliated_centre = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='affiliated_tutors',
    )
    affiliation_status = models.CharField(max_length=20, default='none')  # none | pending | approved
    live_class_url = models.URLField(max_length=300, blank=True, default='')
    live_class_title = models.CharField(max_length=160, blank=True, default='')
    live_class_schedule = models.CharField(max_length=120, blank=True, default='')

    def __str__(self):
        return f"{self.user.username}'s Profile"


class PracticeHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    subject = models.CharField(max_length=100)
    score = models.IntegerField()
    total_questions = models.IntegerField()
    mode = models.CharField(max_length=20)  # 'mock' or 'drill'
    date_taken = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.subject} - {self.score}/{self.total_questions}"


class Question(models.Model):
    exam_type = models.CharField(max_length=20, default='JAMB')
    year = models.IntegerField(default=2025)
    subject = models.CharField(max_length=80)
    topic = models.CharField(max_length=120, default='General')
    passage = models.TextField(blank=True, default='')
    formula = models.CharField(max_length=255, blank=True, default='')
    diagram_label = models.CharField(max_length=255, blank=True, default='')
    question_text = models.TextField()
    options_json = models.JSONField(default=list)
    correct_answer = models.CharField(max_length=1)  # A/B/C/D
    explanation = models.TextField(blank=True, default='')
    difficulty = models.CharField(max_length=20, default='medium')
    status = models.CharField(max_length=20, default='published')  # published | draft
    is_sample = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.exam_type}] {self.subject} - {self.topic}"


class QuestionBookmark(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookmarks')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    kind = models.CharField(max_length=20, default='bookmark')  # bookmark | revision
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'question', 'kind')


class QuestionReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    reason = models.TextField()
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class ExamAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='exam_attempts')
    exam_type = models.CharField(max_length=20)
    subjects_json = models.JSONField(default=list)
    total_questions = models.IntegerField()
    answered_count = models.IntegerField()
    correct_count = models.IntegerField()
    score = models.IntegerField()
    max_score = models.IntegerField()
    percentage = models.IntegerField()
    duration_seconds = models.IntegerField(default=0)
    subject_breakdown_json = models.JSONField(default=list)
    answers_json = models.JSONField(default=dict)
    question_ids_json = models.JSONField(default=list)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-completed_at']


class AIConversation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_conversations')
    title = models.CharField(max_length=200)
    subject = models.CharField(max_length=80, default='Physics')
    topic = models.CharField(max_length=120, default='General')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']


class AIMessage(models.Model):
    conversation = models.ForeignKey(AIConversation, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=20)  # user | assistant
    content = models.TextField()
    response_type = models.CharField(max_length=40, blank=True, default='')
    formula = models.CharField(max_length=255, blank=True, default='')
    steps_json = models.JSONField(default=list, blank=True)
    follow_ups_json = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class DirectMessage(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_messages')
    text = models.TextField()
    attachment_name = models.CharField(max_length=200, blank=True, default='')
    reply_to_id = models.CharField(max_length=40, blank=True, default='')
    reply_preview = models.CharField(max_length=240, blank=True, default='')
    reactions_json = models.JSONField(default=dict, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']


class LibraryResource(models.Model):
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=60)
    subject = models.CharField(max_length=80)
    exam_type = models.CharField(max_length=20, default='JAMB')
    pages = models.IntegerField(default=6)
    read_time = models.CharField(max_length=30, default='10 min')
    summary = models.TextField()
    content_preview_json = models.JSONField(default=list)
    is_sample = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)


class ResourceProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    resource = models.ForeignKey(LibraryResource, on_delete=models.CASCADE)
    progress_percent = models.IntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'resource')


class TutorProfile(models.Model):
    name = models.CharField(max_length=160)
    subjects_json = models.JSONField(default=list)
    location = models.CharField(max_length=120)
    mode = models.CharField(max_length=20, default='Online')  # Online | Physical | Hybrid
    experience_years = models.IntegerField(default=3)
    hourly_rate_naira = models.IntegerField(default=3000)
    qualifications = models.CharField(max_length=200)
    rating = models.FloatField(default=4.8)
    sessions_completed = models.IntegerField(default=0)
    bio = models.TextField()
    is_mock_profile = models.BooleanField(default=True)


class TutorialCentre(models.Model):
    name = models.CharField(max_length=180)
    location = models.CharField(max_length=140)
    subjects_offered_json = models.JSONField(default=list)
    contact_label = models.CharField(max_length=140, default='Enquire via Lambda')
    schedule = models.CharField(max_length=140)
    description = models.TextField()
    is_mock_profile = models.BooleanField(default=True)


class TutorEnquiry(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tutor_enquiries')
    target_name = models.CharField(max_length=180)
    target_type = models.CharField(max_length=20, default='tutor')
    subject = models.CharField(max_length=80)
    message = models.TextField()
    status = models.CharField(max_length=40, default='Sent')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class SubscriptionTransaction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='transactions')
    plan_id = models.CharField(max_length=20)
    plan_name = models.CharField(max_length=40)
    amount_naira = models.IntegerField()
    status = models.CharField(max_length=20, default='success')  # success | failed
    reference = models.CharField(max_length=60, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class ReferralRecord(models.Model):
    partner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='referrals_made')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='referral_origin')
    plan_id = models.CharField(max_length=20)
    commission_naira = models.IntegerField(default=500)
    status = models.CharField(max_length=20, default='pending')  # pending | paid
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ('partner', 'student')
