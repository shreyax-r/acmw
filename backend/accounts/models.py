from django.db import models
from django.contrib.auth.models import User
from django.conf import settings


# Create your models here.

class Role(models.Model):
    TEAM = (
        ('core', 'Core'),
        ('secretary', 'Secretary'),
        ('creative', 'Creative'),
        ('membership', 'Membership'),
        ('tech', 'Technical'),
        ('marketing', 'Marketing'),
        ('devops', 'DevOps'),
        ('manager', 'Manager'),
        ('other', 'Other'),
    )
    name = models.CharField(max_length=100, unique=True, choices=TEAM)
    permissions = models.JSONField(default=dict, blank=True, null=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Role'
        verbose_name_plural = 'Roles'
        ordering = ['name']
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile', null=True, blank=True)
    name = models.CharField(max_length=100, blank=False, null=False)
    email = models.EmailField(max_length=254, unique=True,blank=False, null=False)
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    whats_app_number = models.CharField(max_length=15, blank=True, null=True)
    position = models.CharField(max_length=100, blank=True, null=True)
    team = models.ManyToManyField(Role, blank=True, related_name='user_profiles')
    alumni = models.BooleanField(default=False)
    def __str__(self):
        return f"{self.name} ({self.email})"
    
    def add_to_team(self, role_name):
        obj  = Role.objects.filter(user=self.user).first()
        if obj:
            obj.team.add(role_name)
    
    def remove_from_team(self, role_name):
        obj = Role.objects.filter(user=self.user).first()
        if obj:
            obj.team.remove(role_name)
    
    def get_permissions(self):
        perms = {}
        for role in self.team.all():
            perms.update(role.permissions)
        return perms
    
    def get_team_for_user(self):
        return self.team.all()
    
    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'
        ordering = ['name']

    