from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from .models import UserProfile
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.conf import settings
import secrets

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
@receiver(post_save, sender=User)
def set_password_send_email(sender, instance, created, **kwargs):
    print(f"User {instance.username} created: {created}, Password: {instance.password}")
    if instance.email and not instance.has_usable_password():
        password = secrets.token_urlsafe(12)  # Generate a random password
        instance.set_password(password)  # Set the password for the user
        print(f"Password set for user {instance.username}: {password}")
        instance.save()
        try:
            message = f"""
            Hello {instance.username},
            
            Your account has been created successfully. Please log in and reset your password.
            
            Here are your login details:
            Username: {instance.username}
            Password: {password}
            
            Thank you! Best regards,
            ACM-W BITS Pilani Dubai Team"""
            # Optionally, send an email to the user about the password reset
            send_mail(
                f"Welcome to ACM-W BITS Pilani Dubai-{instance.profile.name}",
                message,
                settings.DEFAULT_FROM_EMAIL,
                [instance.email],
                fail_silently=False
            )
        except Exception as e:
            print(f"Error sending email: {e}")

@receiver(pre_save, sender=User)
def change_password_send_mail(sender, instance, **kwargs):
    # Skip if new user (no ID yet)
    if instance.pk is None:
        return
    
    try:
        old_password = User.objects.get(pk=instance.pk).password
    except User.DoesNotExist:
        return
    
    # Only trigger if password changed
    if instance.email and (old_password != instance.password):
        try:
            message = f"""
            Hello {instance.username},
            
            Your password has been changed successfully. Please log in with your new password.
            
            Thank you! Best regards,
            ACM-W BITS Pilani Dubai Team"""
            send_mail(
                f"Password Changed for {instance.profile.name}",
                message,
                settings.DEFAULT_FROM_EMAIL,
                [instance.email],
                fail_silently=False
            )
        except Exception as e:
            print(f"Error sending email: {e}")
