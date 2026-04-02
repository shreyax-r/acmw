#models - tables
from django.conf import settings
from django.db import models
from django.contrib.auth import get_user_model

#each class is a table
class Event(models.Model):
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
#columns in tABLE
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    date = models.DateTimeField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='planned')
    location = models.CharField(max_length=255, blank=True, null=True)
    budget = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    created_by = models.ForeignKey(get_user_model(), on_delete=models.CASCADE)
    participants = models.IntegerField(default=0)
    finalized = models.BooleanField(default=False)

    class Meta:
        ordering = ['id']  # Added for consistent ordering and pagination fixes


class EventImage(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='events/%Y/%m/')
    uploaded_by = models.ForeignKey(get_user_model(), on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)
