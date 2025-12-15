from rest_framework.routers import DefaultRouter

from .views import EventViewSet, EventReportViewSet


router = DefaultRouter()
router.register(r"events", EventViewSet, basename="event")
router.register(r"event-reports", EventReportViewSet, basename="event-report")

urlpatterns = router.urls


