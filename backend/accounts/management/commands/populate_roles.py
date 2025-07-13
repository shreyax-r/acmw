from django.core.management.base import BaseCommand
from accounts.models import Role

class Command(BaseCommand):
    help = 'Populate roles in the database'

    def handle(self, *args, **kwargs):
        roles = [
            {'name': 'core', 
             'permissions': {'manage_cal': True,
                             'manage_event_dets': True,
                             'manage_members': True,
                             'manage_treasury': True,
                             'manage_certificates': True,
                             'generate_reports': True,
                             'delete_data': True}},
            {'name': 'secretary', 
             'permissions': {'manage_cal': True,
                             'delete_data': False}},
            {'name': 'creative', 
             'permissions': {'view_cal': True,
                             'manage_certificates': True,
                             'manage_event_dets': True,
                             'delete_data': False}},
            {'name': 'membership', 
             'permissions': {'view_cal': True,
                             'manage_members': True,
                             'manage_treasury': True}},
            {'name': 'technical', 
             'permissions': {'view_cal': True,
                             'manage_event_dets': True,
                             'delete_data': False}},
            {'name': 'marketing', 
             'permissions': {'view_cal': True,
                             'manage_event_dets': True,
                             'delete_data': False}},
            {'name': 'devops', 
             'permissions': {'manage_cal': True,
                             'manage_event_dets': True,
                             'manage_members': True,
                             'manage_treasury': True,
                             'manage_certificates': True,
                             'generate_reports': True,
                             'delete_data': False}},
            {'name': 'manager', 
             'permissions': {'manage_cal': True,
                             'delete_data': False}},
            {'name': 'other', 
             'permissions': {'view_cal': True,
                             'delete_data': False}},
            
        ]
        
        for role_name in roles:
            role, created = Role.objects.get_or_create(name=role_name['name'], defaults={'permissions':role_name['permissions']})
            if created:
                self.stdout.write(self.style.SUCCESS(f'Role "{role.name}" created successfully.'))
                role.save()
            else:
                self.stdout.write(self.style.WARNING(f'Role "{role.name}" already exists.'))