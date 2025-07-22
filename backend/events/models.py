from django.db import models
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.conf import settings


# Create your models here.
class Event(models.Model):
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    date = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='planned')
    image = models.ImageField(upload_to='events/', blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, null=True)
    budget = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    created_by = models.ForeignKey(get_user_model(), on_delete=models.CASCADE, related_name='events_created')
    participants = models.IntegerField(default=0)
    finalized = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.title} - {self.date.strftime('%Y-%m-%d')}"

    class Meta:
        ordering = ['-date']