from django.shortcuts import render
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework import status

from .models import Event, EventReport
from .serializers import EventSerializer, EventReportSerializer

#api endpoints
#viewset -> create,update,delete,read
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
    permission_classes = [permissions.IsAuthenticated]
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

#custom method
    @action(detail=True, methods=["post"], url_path="upload-report")
    def upload_report(self, request, pk=None):
        """
        Upload or replace the PDF report for this event.

        Usage (multipart/form-data):
            - field name: `pdf_file`
            - value:      the PDF file to upload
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

