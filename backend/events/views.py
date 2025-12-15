from django.shortcuts import get_object_or_404
from django.http import FileResponse

from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status

from .models import Event, EventReport
from .serializers import EventSerializer, EventReportSerializer


class EventViewSet(viewsets.ModelViewSet):
    """
    Basic CRUD for events plus custom actions to upload and download
    the event report PDF.
    """

    queryset = Event.objects.all().order_by("-date")
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=["post"], url_path="upload-report")
    def upload_report(self, request, pk=None):
        """
        Upload or replace the PDF report for this event.

        Usage (multipart/form-data):
            - field name: `pdf_file`
            - value:      the PDF file to upload
        """
        event = self.get_object()

        pdf = request.FILES.get("pdf_file")
        if not pdf:
            return Response(
                {"detail": "No file provided. Use field name 'pdf_file'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        report, _ = EventReport.objects.get_or_create(event=event)
        report.pdf_file = pdf
        report.save()

        serializer = EventReportSerializer(report, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get"], url_path="download-report")
    def download_report(self, request, pk=None):
        """
        Download the PDF report attached to this event.
        """
        event = self.get_object()
        report = get_object_or_404(EventReport, event=event)

        if not report.pdf_file:
            return Response(
                {"detail": "No report PDF has been uploaded for this event."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return FileResponse(
            report.pdf_file.open(),
            as_attachment=True,
            filename=f"event_report_{event.id}.pdf",
        )


class EventReportViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Read-only viewset for listing and retrieving event reports.
    Uploads should go through the `upload-report` action on `EventViewSet`.
    """

    queryset = EventReport.objects.select_related("event").all().order_by("-generated_at")
    serializer_class = EventReportSerializer
    permission_classes = [permissions.IsAuthenticated]

