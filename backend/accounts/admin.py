from django.contrib import admin
from .models import UserProfile
from django.contrib.auth.admin import UserAdmin

# Register your models here.
class UserProfileAdmin(admin.ModelAdmin):
    model = UserProfile
    list_display = ('name', 'email', 'department', 'position', 'alumni')
    search_fields = ('name', 'email', )
    list_filter = ('department', 'alumni')
    ordering = ('name',)

admin.site.register(UserProfile, UserProfileAdmin)