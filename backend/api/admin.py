from django.contrib import admin
from .models import (
    AIConversation,
    AIMessage,
    DirectMessage,
    ExamAttempt,
    LibraryResource,
    PracticeHistory,
    Profile,
    Question,
    QuestionBookmark,
    QuestionReport,
    ResourceProgress,
    SubscriptionTransaction,
    TutorialCentre,
    TutorEnquiry,
    TutorProfile,
)


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'exam_type', 'plan_id', 'total_xp', 'streak', 'is_verified')
    list_filter = ('role', 'exam_type', 'plan_id', 'is_verified')
    search_fields = ('user__username', 'user__email', 'school')


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'exam_type', 'year', 'subject', 'topic', 'correct_answer', 'status', 'is_sample')
    list_filter = ('exam_type', 'subject', 'status', 'difficulty', 'is_sample')
    search_fields = ('question_text', 'topic', 'subject')


admin.site.register(PracticeHistory)
admin.site.register(QuestionBookmark)
admin.site.register(QuestionReport)
admin.site.register(ExamAttempt)
admin.site.register(AIConversation)
admin.site.register(AIMessage)
admin.site.register(DirectMessage)
admin.site.register(LibraryResource)
admin.site.register(ResourceProgress)
admin.site.register(TutorProfile)
admin.site.register(TutorialCentre)
admin.site.register(TutorEnquiry)
admin.site.register(SubscriptionTransaction)
