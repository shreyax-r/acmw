from django.contrib import admin
from .models import Event

# Register your models here.
class EventAdmin(admin.ModelAdmin):
    model = Event
    list_display = ('title', 'date', 'status', 'created_by')
    search_fields = ('title', 'description', 'location')
    list_filter = ('status', 'date', 'created_by')
    ordering = ('-date',)

admin.site.register(Event, EventAdmin)
