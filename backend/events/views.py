from django.shortcuts import render
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.utils import timezone
import io
from accounts.permissions import *

from .models import Event, EventImage
from .serializers import EventSerializer, EventImageSerializer
# from .reports import EventReportGenerator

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
    permission_classes = [IsAuthenticated, IsTechnical | IsCoreCouncil | IsSecretary]
    parser_classes = [MultiPartParser, FormParser]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'location', 'created_by']
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    def get_queryset(self):
        queryset = Event.objects.select_related('created_by').prefetch_related('images')
        if self.request.query_params.get('my_events'):
            queryset = queryset.filter(created_by=self.request.user)

        return queryset
    
    # Custom Actions
    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def images(self, request, pk=None):
        """
        Upload image to specific event
        POST /events/{id}/images/
        """
        event = self.get_object()
        serializer = EventImageSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            EventImage.objects.create(
                event=event,
                image=serializer.validated_data['image'],
                uploaded_by=request.user
            )
            event_serializer = EventSerializer(event, context={'request': request})
            return Response(event_serializer.data, status=status.HTTP_201_CREATED)
        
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
    
    # @action(detail=False, methods=['get'])
    # def reports(self, request):
    #     """
    #     Generate and download monthly report
    #     GET /events/reports/?year=2024&month=6
    #     """
    #     year = int(request.query_params.get('year', timezone.now().year))
    #     month = int(request.query_params.get('month', timezone.now().month))
        
    #     # Generate report
    #     report_generator = EventReportGenerator()
    #     pdf_buffer = report_generator.generate_monthly_report(year, month)
        
    #     # Return PDF response
    #     response = HttpResponse(content_type='application/pdf')
    #     response['Content-Disposition'] = f'attachment; filename="events_report_{year}_{month:02d}.pdf"'
    #     response.write(pdf_buffer.getvalue())
        
    #     return response