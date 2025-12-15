from django.db import models
from django.utils.timezone import now


class Event(models.Model):
    """
    Basic event model. Can be extended later with more fields as needed.
    """

    name = models.CharField(max_length=255)
    date = models.DateField()
    location = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(default=now)

    def __str__(self) -> str:
        return f"{self.name} ({self.date})"


class EventReport(models.Model):
    """
    Stores the generated PDF report for an event.

    The initial PDF is created from a static template
    in `backend/events/pdf_templates/event_report_template.pdf`
    via a post_save signal.
    """

    event = models.OneToOneField(Event, on_delete=models.CASCADE, related_name="report")
    pdf_file = models.FileField(upload_to="event_reports/", blank=True, null=True)
    generated_at = models.DateTimeField(default=now)
    last_modified = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"Report for {self.event}"

