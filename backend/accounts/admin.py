from django.contrib import admin
from .models import UserProfile
from django.contrib.auth.admin import UserAdmin

# Register your models here.
class UserProfileAdmin(UserAdmin):
    model = UserProfile
    list_display = ('name', 'email', 'user_id', 'department', 'position', 'alumni')
    search_fields = ('name', 'email', 'user_id')
    list_filter = ('department', 'alumni')
    ordering = ('name',)

admin.site.register(UserProfile, UserProfileAdmin)