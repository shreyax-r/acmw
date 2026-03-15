from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Q

from .models import Meeting, Attendance, MeetingMinutes
from .serializers import MeetingSerializer, AttendanceSerializer, MeetingMinutesSerializer


class MeetingViewSet(viewsets.ModelViewSet):
    queryset = Meeting.objects.all()
    serializer_class = MeetingSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=True, methods=['get'])
    def attendance_report(self, request, pk=None):
        meeting = self.get_object()

        total = Attendance.objects.filter(meeting=meeting).count()
        present = Attendance.objects.filter(meeting=meeting, status="PRESENT").count()
        absent = Attendance.objects.filter(meeting=meeting, status="ABSENT").count()

        return Response({
            "meeting": meeting.title,
            "total_records": total,
            "present": present,
            "absent": absent
        })


class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]


class MeetingMinutesViewSet(viewsets.ModelViewSet):
    queryset = MeetingMinutes.objects.all()
    serializer_class = MeetingMinutesSerializer
    permission_classes = [permissions.IsAuthenticated]


class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        users = Attendance.objects.values('user__username').annotate(
            total=Count('id'),
            present=Count('id', filter=Q(status="PRESENT"))
        )

        data = []

        for u in users:
            percentage = 0
            if u["total"] > 0:
                percentage = (u["present"] / u["total"]) * 100

            data.append({
                "user": u["user__username"],
                "attendance_percentage": round(percentage, 2)
            })

        return Response(data)