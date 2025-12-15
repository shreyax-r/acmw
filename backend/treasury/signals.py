from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.core.files import File
from django.conf import settings
import os
from io import BytesIO
from reportlab.pdfgen import canvas
from django.core.files.base import ContentFile
from django.utils.timezone import now

from .models import Transaction, Receipt, WithdrawalForm, EditHistory


@receiver(post_save, sender=Transaction)
def create_receipt_and_withdrawal(sender, instance, created, **kwargs):
    if created:
        # Receipt PDF generation
        buffer = BytesIO()
        p = canvas.Canvas(buffer)
        p.drawString(100, 800, f"Receipt for Transaction #{instance.id}")
        p.drawString(100, 780, f"Description: {instance.description}")
        p.drawString(100, 760, f"Amount: {instance.amount}")
        p.drawString(100, 740, f"Date: {now().strftime('%Y-%m-%d %H:%M')}")
        p.showPage()
        p.save()
        buffer.seek(0)

        receipt, _ = Receipt.objects.get_or_create(transaction=instance)
        receipt.pdf_file.save(f"receipt_{instance.id}.pdf", ContentFile(buffer.read()), save=True)

        # Withdrawal Form PDF generation
        buffer2 = BytesIO()
        p2 = canvas.Canvas(buffer2)
        p2.drawString(100, 800, f"Withdrawal Form for Transaction #{instance.id}")
        p2.drawString(100, 780, f"Amount: {instance.amount}")
        p2.showPage()
        p2.save()
        buffer2.seek(0)

        withdrawal, _ = WithdrawalForm.objects.get_or_create(transaction=instance, user=instance.user)
        withdrawal.pdf_file.save(f"withdrawal_{instance.id}.pdf", ContentFile(buffer2.read()), save=True)


@receiver(pre_save, sender=Transaction)
def record_edit_history(sender, instance, **kwargs):
    if not instance._state.adding:
        old_instance = sender.objects.get(pk=instance.pk)
        for field in ['description', 'amount', 'status']:
            old_value = getattr(old_instance, field)
            new_value = getattr(instance, field)
            if old_value != new_value:
                edited_by = getattr(instance, 'last_edited_by', None)
                EditHistory.objects.create(
                    transaction=instance,
                    edited_by=edited_by,
                    field_changed=field,
                    old_value=str(old_value),
                    new_value=str(new_value)
                )