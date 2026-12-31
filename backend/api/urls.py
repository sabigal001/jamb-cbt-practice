from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import QuestionViewSet, ProfileViewSet, AuthView, CustomTokenObtainPairView
from . import v2_views

router = DefaultRouter()
router.register(r'questions', QuestionViewSet, basename='questions')
router.register(r'profile', ProfileViewSet, basename='profile')
router.register(r'auth', AuthView, basename='auth')

urlpatterns = [
    # Health check
    path('health/', v2_views.health_check, name='health-check'),

    # Legacy JWT token routes (kept for backward compatibility)
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # V2 correlated platform routes
    path('v2/auth/register/', v2_views.auth_register, name='v2-register'),
    path('v2/auth/login/', v2_views.auth_login, name='v2-login'),
    path('v2/auth/me/', v2_views.auth_me, name='v2-me'),

    path('v2/questions/', v2_views.questions_list_create, name='v2-questions'),
    path('v2/questions/<int:pk>/', v2_views.question_detail, name='v2-question-detail'),
    path('v2/questions/report/', v2_views.question_report, name='v2-question-report'),
    path('v2/bookmarks/', v2_views.bookmarks_list, name='v2-bookmarks'),
    path('v2/bookmarks/toggle/', v2_views.bookmarks_toggle, name='v2-bookmarks-toggle'),

    path('v2/exams/attempts/', v2_views.exam_attempts, name='v2-exam-attempts'),
    path('v2/leaderboard/', v2_views.leaderboard_list, name='v2-leaderboard'),

    path('v2/ai/conversations/', v2_views.ai_conversations, name='v2-ai-convs'),
    path('v2/ai/conversations/<int:conv_id>/reply/', v2_views.ai_reply, name='v2-ai-reply'),

    path('v2/messages/', v2_views.messages_threads, name='v2-messages'),
    path('v2/messages/<int:recipient_id>/send/', v2_views.messages_send, name='v2-messages-send'),
    path('v2/messages/react/<int:message_id>/', v2_views.messages_react, name='v2-messages-react'),

    path('v2/library/', v2_views.library_list, name='v2-library'),
    path('v2/library/<int:resource_id>/progress/', v2_views.library_progress, name='v2-library-progress'),

    path('v2/tutors/', v2_views.tutors_list, name='v2-tutors'),
    path('v2/enquiries/', v2_views.tutor_enquiries, name='v2-enquiries'),

    path('v2/subscriptions/plans/', v2_views.subscription_plans, name='v2-plans'),
    path('v2/subscriptions/transactions/', v2_views.subscription_transactions, name='v2-txs'),
    path('v2/subscriptions/checkout/', v2_views.subscription_checkout, name='v2-checkout'),

    path('v2/admin/overview/', v2_views.admin_overview, name='v2-admin-overview'),
    path('v2/admin/students/', v2_views.admin_students, name='v2-admin-students'),
    path('v2/admin/questions/export/', v2_views.admin_export_csv, name='v2-admin-export'),

    # Legacy router routes
    path('', include(router.urls)),
]
