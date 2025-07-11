from django.db import models
from django.contrib.auth.models import User
from django.conf import settings


# Create your models here.
class UserProfile(models.Model):
    TEAM = (
        ('core', 'Core'),
        ('secretary', 'Secretary'),
        ('creative', 'Creative'),
        ('membership', 'Membership'),
        ('tech', 'Technical'),
        ('marketing', 'Marketing'),
        ('devops', 'DevOps'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile', null=True, blank=True)
    name = models.CharField(max_length=100, blank=False, null=False)
    email = models.EmailField(max_length=254, unique=True,blank=False, null=False)
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    whats_app_number = models.CharField(max_length=15, blank=True, null=True)
    position = models.CharField(max_length=100, blank=True, null=True)
    department = models.CharField(max_length=100, blank=False, null=False, choices=TEAM)
    alumni = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.name} ({self.email})"
    
    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
        ordering = ['name']

    