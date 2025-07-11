from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from .models import UserProfile
from django.contrib.auth.models import User

@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        name = instance.username.replace('.', ' ').title()  # Format username to a more readable name
        UserProfile.objects.create(user=instance, name=name)
    obj = instance.profile
    if not obj.email:
        obj.email = instance.email
        obj.save()
        
## have to set changes if name is updated: later