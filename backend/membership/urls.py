from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MemberViewSet, MemberActivityViewSet, MembershipDuesViewSet

# Create a router and register our viewsets
router = DefaultRouter()
router.register(r'members', MemberViewSet, basename='member')
router.register(r'activities', MemberActivityViewSet, basename='activity')
router.register(r'dues', MembershipDuesViewSet, basename='dues')

# The API URLs are now determined automatically by the router
urlpatterns = [
    path('', include(router.urls)),
]
