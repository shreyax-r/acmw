from django.conf import settings
from django.db import models
from django.utils import timezone


class Event(models.Model):
    STATUS_CHOICES = [
        ("planned", "Planned"),
        ("ongoing", "Ongoing"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    date = models.DateTimeField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="planned")
    location = models.CharField(max_length=255, blank=True, null=True)
    budget = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    participants = models.IntegerField(default=0)
    finalized = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
    )

    def __str__(self) -> str:  # pragma: no cover - simple repr
        return self.title


class EventImage(models.Model):
    event = models.ForeignKey(
        Event,
        related_name="images",
        on_delete=models.CASCADE,
    )
    image = models.ImageField(upload_to="events/%Y/%m/")
    uploaded_at = models.DateTimeField(auto_now_add=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
    )

    def __str__(self) -> str:  # pragma: no cover
        return f"Image for {self.event_id} ({self.id})"


class EventReport(models.Model):
    event = models.OneToOneField(
        Event,
        related_name="report",
        on_delete=models.CASCADE,
    )
    pdf_file = models.FileField(upload_to="event_reports/", blank=True, null=True)
    generated_at = models.DateTimeField(default=timezone.now)
    last_modified = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:  # pragma: no cover
        return f"Report for {self.event_id}"
