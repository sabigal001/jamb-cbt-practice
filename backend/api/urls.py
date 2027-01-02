from django.urls import include, path, re_path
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
    re_path(r'^health/?$', v2_views.health_check, name='health-check'),

    # Legacy JWT token routes
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # V2 correlated platform routes (accept with or without trailing slash)
    re_path(r'^v2/auth/register/?$', v2_views.auth_register, name='v2-register'),
    re_path(r'^v2/auth/login/?$', v2_views.auth_login, name='v2-login'),
    re_path(r'^v2/auth/me/?$', v2_views.auth_me, name='v2-me'),
    re_path(r'^v2/auth/verify-email/?$', v2_views.auth_verify_email, name='v2-verify-email'),
    re_path(r'^v2/auth/resend-verification/?$', v2_views.auth_resend_verification, name='v2-resend-verification'),

    re_path(r'^v2/questions/?$', v2_views.questions_list_create, name='v2-questions'),
    re_path(r'^v2/questions/(?P<pk>\d+)/?$', v2_views.question_detail, name='v2-question-detail'),
    re_path(r'^v2/questions/report/?$', v2_views.question_report, name='v2-question-report'),
    re_path(r'^v2/bookmarks/?$', v2_views.bookmarks_list, name='v2-bookmarks'),
    re_path(r'^v2/bookmarks/toggle/?$', v2_views.bookmarks_toggle, name='v2-bookmarks-toggle'),

    re_path(r'^v2/exams/attempts/?$', v2_views.exam_attempts, name='v2-exam-attempts'),
    re_path(r'^v2/leaderboard/?$', v2_views.leaderboard_list, name='v2-leaderboard'),

    re_path(r'^v2/ai/conversations/?$', v2_views.ai_conversations, name='v2-ai-convs'),
    re_path(r'^v2/ai/conversations/(?P<conv_id>\d+)/reply/?$', v2_views.ai_reply, name='v2-ai-reply'),

    re_path(r'^v2/messages/?$', v2_views.messages_threads, name='v2-messages'),
    re_path(r'^v2/messages/(?P<recipient_id>\d+)/send/?$', v2_views.messages_send, name='v2-messages-send'),
    re_path(r'^v2/messages/react/(?P<message_id>\d+)/?$', v2_views.messages_react, name='v2-messages-react'),

    re_path(r'^v2/library/?$', v2_views.library_list, name='v2-library'),
    re_path(r'^v2/library/(?P<resource_id>\d+)/progress/?$', v2_views.library_progress, name='v2-library-progress'),

    re_path(r'^v2/tutors/?$', v2_views.tutors_list, name='v2-tutors'),
    re_path(r'^v2/enquiries/?$', v2_views.tutor_enquiries, name='v2-enquiries'),
    re_path(r'^v2/partner/dashboard/?$', v2_views.partner_dashboard, name='v2-partner-dashboard'),
    re_path(r'^v2/partner/centres/?$', v2_views.partner_centres_list, name='v2-partner-centres'),
    re_path(r'^v2/partner/affiliate/?$', v2_views.partner_affiliate, name='v2-partner-affiliate'),
    re_path(r'^v2/partner/affiliates/(?P<tutor_id>\d+)/?$', v2_views.partner_affiliate_manage, name='v2-partner-affiliate-manage'),
    re_path(r'^v2/partner/live-class/?$', v2_views.partner_live_class, name='v2-partner-live-class'),

    re_path(r'^v2/subscriptions/plans/?$', v2_views.subscription_plans, name='v2-plans'),
    re_path(r'^v2/subscriptions/transactions/?$', v2_views.subscription_transactions, name='v2-txs'),
    re_path(r'^v2/subscriptions/checkout/?$', v2_views.subscription_checkout, name='v2-checkout'),

    re_path(r'^v2/admin/overview/?$', v2_views.admin_overview, name='v2-admin-overview'),
    re_path(r'^v2/admin/students/?$', v2_views.admin_students, name='v2-admin-students'),
    re_path(r'^v2/admin/reports/?$', v2_views.admin_reports_list, name='v2-admin-reports'),
    re_path(r'^v2/admin/reports/(?P<pk>\d+)/?$', v2_views.admin_report_toggle, name='v2-admin-report-toggle'),
    re_path(r'^v2/admin/questions/export/?$', v2_views.admin_export_csv, name='v2-admin-export'),

    # Legacy router routes
    path('', include(router.urls)),
]
