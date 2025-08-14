from django.contrib import admin
from .models import UserProfile, Role
from django.contrib.auth.admin import UserAdmin

# Register your models here.
class UserProfileAdmin(admin.ModelAdmin):
    model = UserProfile
    list_display = ('name', 'email', 'position', 'alumni')
    search_fields = ('name', 'email', )
    list_filter = ('team', 'alumni')
    ordering = ('name',)

class RoleAdmin(admin.ModelAdmin):
    model = Role
    list_display = ('name',)
    search_fields = ('name',)
    ordering = ('name',)

admin.site.register(UserProfile, UserProfileAdmin)
admin.site.register(Role, RoleAdmin)