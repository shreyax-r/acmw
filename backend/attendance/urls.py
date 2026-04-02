from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MeetingViewSet, AttendanceViewSet, MeetingMinutesViewSet, AnalyticsViewSet

router = DefaultRouter()
router.register(r'meetings', MeetingViewSet)
router.register(r'attendance', AttendanceViewSet)
router.register(r'minutes', MeetingMinutesViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('analytics/', AnalyticsViewSet.as_view({'get': 'list'})),
]