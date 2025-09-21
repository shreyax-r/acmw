from django.shortcuts import render
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.utils import timezone
import io
from accounts.permissions import *


from .models import Event, EventImage
from .serializers import EventSerializer, EventImageSerializer
# from .reports import EventReportGenerator


class OrPermission(BasePermission):
    """
    Combine multiple permissions using OR logic.
    """
    def __init__(self, *perms):
        self.perms = [perm() for perm in perms]

    def has_permission(self, request, view):
        return any(perm.has_permission(request, view) for perm in self.perms)


class EventViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Event CRUD operations
    
    Automatically provides:
    - list(): GET /events/
    - create(): POST /events/
    - retrieve(): GET /events/{id}/
    - update(): PUT /events/{id}/
    - partial_update(): PATCH /events/{id}/
    - destroy(): DELETE /events/{id}/
    """
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'location', 'created_by']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            # allow all authenticated users to view list and retrieve
            return [IsAuthenticated()]
        # For other actions, require user to have at least one role permission
        return [OrPermission(IsTechnical, IsCoreCouncil, IsSecretary)]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_queryset(self):
        queryset = Event.objects.select_related('created_by').distinct()
        location = self.request.query_params.get('location')
        my_events = self.request.query_params.get('my_events')
        if location:
            queryset = queryset.filter(location=location)
        if my_events == 'true':
            queryset = queryset.filter(created_by=self.request.user)
        print("get_queryset count:", queryset.count())
        print("get_queryset SQL:", queryset.query)
        return queryset

    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def images(self, request, pk=None):
        """
        Upload image to specific event
        POST /events/{id}/images/
        """
        event = self.get_object()
        serializer = EventImageSerializer(data=request.data, context={'request': request, 'event': event})

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        print("Image upload errors:", serializer.errors)
        print("Uploaded file:", request.FILES)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='images/(?P<image_id>[^/.]+)')
    def delete_image(self, request, pk=None, image_id=None):
        """
        Delete specific image from event
        DELETE /events/{id}/images/{image_id}/
        """
        event = self.get_object()

        try:
            image = EventImage.objects.get(id=image_id, event=event)
            image.delete()  # This also deletes the file
            return Response(status=status.HTTP_204_NO_CONTENT)
        except EventImage.DoesNotExist:
            return Response(
                {'error': 'Image not found'},
                status=status.HTTP_404_NOT_FOUND
            )

