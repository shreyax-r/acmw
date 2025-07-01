from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings


# Create your models here.
class UserProfile(AbstractUser):
    TEAM = (
        ('core', 'HR'),
        ('secretary', 'Finance'),
        ('creative', 'Engineering'),
        ('membership', 'Marketing'),
        ('tech', 'Sales'),
        ('marketing', 'Support'),
        ('devops', 'DevOps'),
    )
    
    name = models.CharField(max_length=100, blank=False, null=False)
    email = models.EmailField(max_length=254, unique=True,blank=False, null=False)
    user_id = models.CharField(max_length=100, unique=True, blank=False, null=False)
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

    