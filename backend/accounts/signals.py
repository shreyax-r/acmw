import os
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.conf import settings
import secrets
from .models import UserProfile

User = get_user_model()

# Skip signals if testing
TESTING = os.environ.get('DJANGO_TESTING') == '1'

if not TESTING:
    @receiver(post_save, sender=User)
    def create_user_profile(sender, instance, created, **kwargs):
        if created:
            name = instance.username.replace('.', ' ').title()
            UserProfile.objects.create(user=instance, name=name, email=instance.email if instance.email else None )
        else:
            # Ensure profile email is set
            profile = getattr(instance, 'profile', None)
            if profile and not profile.email:
                profile.email = instance.email if instance.email else None
                profile.save()

    @receiver(post_save, sender=User)
    def set_password_send_email(sender, instance, created, **kwargs):
        if created and instance.email and not instance.has_usable_password():
            password = secrets.token_urlsafe(12)
            instance.set_password(password)
            instance.save()
            try:
                message = f"""
Hello {instance.username},

Your account has been created successfully. Please log in and reset your password.

Username: {instance.username}
Password: {password}

Best regards,
ACM-W BITS Pilani Dubai Team"""
                send_mail(
                    f"Welcome to ACM-W BITS Pilani Dubai - {instance.username}",
                    message,
                    settings.DEFAULT_FROM_EMAIL,
                    [instance.email],
                    fail_silently=False
                )
            except Exception as e:
                print(f"Error sending email: {e}")

    @receiver(pre_save, sender=User)
    def change_password_send_mail(sender, instance, **kwargs):
        if instance.pk:  # Only for existing users
            try:
                old_user = User.objects.get(pk=instance.pk)
                if instance.email and old_user.password != instance.password:
                    try:
                        message = f"""
Hello {instance.username},

Your password has been changed successfully.

Best regards,
ACM-W BITS Pilani Dubai Team"""
                        send_mail(
                            f"Password Changed for {instance.username}",
                            message,
                            settings.DEFAULT_FROM_EMAIL,
                            [instance.email],
                            fail_silently=False
                        )
                    except Exception as e:
                        print(f"Error sending email: {e}")
            except User.DoesNotExist:
                pass
