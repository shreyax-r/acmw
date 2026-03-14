from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import EventViewSet, EventReportViewSet

#which url goes to which view
#router auto creates endpoints for each url
router = DefaultRouter()
router.register(r'events', EventViewSet, basename='event')

urlpatterns = [
    path('', include(router.urls)),
]


# This automatically creates:
# GET    /events/           -> list()
# POST   /events/           -> create()
# GET    /events/{id}/      -> retrieve()
# PUT    /events/{id}/      -> update()
# PATCH  /events/{id}/      -> partial_update()
# DELETE /events/{id}/      -> destroy()
# POST  /events/{id}/images -> upload_image() [custom action]
# PUT   /events/{id}/images/{image_id}/ -> update_image() [custom action]
# DELETE /events/{id}/images/{image_id}/ -> delete_image() [custom action]
# GET   /events/reports/ -> generate_report() [custom action]