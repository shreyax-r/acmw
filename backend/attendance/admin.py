from django.contrib import admin
from .models import Meeting, Attendance, MeetingMinutes


admin.site.register(Meeting)
admin.site.register(Attendance)
admin.site.register(MeetingMinutes)
