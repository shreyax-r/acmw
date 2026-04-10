from django.db import models
from django.contrib.auth.models import User
from membership.models import Member


class Meeting(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    date = models.DateTimeField()
    location = models.CharField(max_length=255, blank=True, null=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Attendance(models.Model):
    STATUS_CHOICES = [
        ('PRESENT', 'Present'),
        ('ABSENT', 'Absent'),
    ]

    meeting = models.ForeignKey(
        Meeting,
        on_delete=models.CASCADE,
        related_name="attendances"
    )

    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE
    )

    status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('meeting', 'member')

    def __str__(self):
        return f"{self.member.name} - {self.meeting} - {self.status}"


class MeetingMinutes(models.Model):
    meeting = models.OneToOneField(
        Meeting,
        on_delete=models.CASCADE,
        related_name="minutes"
    )
    notes = models.TextField(blank=True, null=True)
    file = models.FileField(upload_to="meeting_minutes/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Minutes for {self.meeting}"