from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.core.files.base import ContentFile
from django.utils.timezone import now
from io import BytesIO
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4
import os
from django.conf import settings
from PIL import Image

from .models import Transaction, Receipt, WithdrawalForm, EditHistory

WATCHED_FIELDS = ['description', 'purpose', 'amount', 'status', 'transaction_type', 'event', 'notes']


def process_logo(image_path):
    """Convert PNG with transparency to RGB with white background"""
    pil_img = Image.open(image_path).convert("RGBA")

    # Create white background
    background = Image.new("RGB", pil_img.size, (255, 255, 255))
    background.paste(pil_img, mask=pil_img.split()[3])  # Apply alpha channel

    temp_buffer = BytesIO()
    background.save(temp_buffer, format="PNG")
    temp_buffer.seek(0)

    return ImageReader(temp_buffer)


def add_logos(p):
    """Add two logos to the PDF (left and right alignment)"""
    try:
        # Logo 1 - Left
        logo1_path = os.path.join(settings.BASE_DIR, 'treasury', 'logos', 'acmwlogo.png')
        if os.path.exists(logo1_path):
            img1 = process_logo(logo1_path)
            p.drawImage(img1, 30, 720, width=120, height=120, preserveAspectRatio=True)

        # Logo 2 - Right
        logo2_path = os.path.join(settings.BASE_DIR, 'treasury', 'logos', 'bitslogo.png')
        if os.path.exists(logo2_path):
            img2 = process_logo(logo2_path)
            p.drawImage(img2, 490, 730, width=90, height=90, preserveAspectRatio=True)

    except Exception as e:
        print(f"Error adding logos: {e}")


@receiver(post_save, sender=Transaction)
def create_receipt_and_withdrawal(sender, instance, created, **kwargs):
    """Auto-generate receipt and withdrawal PDFs when a transaction is first created."""
    if not created:
        return

    width, height = A4

    # ── RECEIPT PDF ──
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)

    add_logos(p)

    p.setFont("Helvetica-Bold", 16)
    p.drawString(width / 2 - 80, 670, "Payment Acknowledgement")

    y = 630
    p.setFont("Helvetica", 12)
    p.drawString(100, y, f"Student Name: {instance.student_name}")
    p.drawString(100, y - 25, f"Student ID:   {instance.student_id if instance.student_id != 'UNKNOWN' else ''}")
    p.drawString(100, y - 50, f"Type:    {instance.transaction_type}")
    p.drawString(100, y - 75, f"Purpose: {instance.purpose or instance.description}")
    p.drawString(100, y - 100, f"Amount:  AED {instance.amount}")
    p.drawString(100, y - 125, f"Status:  {instance.status}")
    p.drawString(100, y - 150, f"Date:    {now().strftime('%d/%m/%Y')}")

    p.showPage()
    p.save()
    buffer.seek(0)

    receipt, _ = Receipt.objects.get_or_create(transaction=instance)
    receipt.receipt_file.save(
        f"receipt_{instance.id}.pdf",
        ContentFile(buffer.read()),
        save=True,
    )

    # ── WITHDRAWAL FORM PDF ──
    buffer2 = BytesIO()
    p2 = canvas.Canvas(buffer2, pagesize=A4)

    add_logos(p2)

    p2.setFont("Helvetica-Bold", 16)
    p2.drawString(width / 2 - 80, 670, "Withdrawal Request Form")

    y = 630
    p2.setFont("Helvetica", 12)
    p2.drawString(100, y, f"Student Name: {instance.student_name}")
    p2.drawString(100, y - 25, f"Student ID:   {instance.student_id if instance.student_id != 'UNKNOWN' else ''}")
    p2.drawString(100, y - 50, f"Type:    {instance.transaction_type}")
    p2.drawString(100, y - 75, f"Purpose: {instance.purpose or instance.description}")
    p2.drawString(100, y - 100, f"Amount:  AED {instance.amount}")
    p2.drawString(100, y - 125, f"Status:  {instance.status}")
    p2.drawString(100, y - 150, f"Date:    {now().strftime('%d/%m/%Y')}")

    p2.showPage()
    p2.save()
    buffer2.seek(0)

    withdrawal, _ = WithdrawalForm.objects.get_or_create(
        transaction=instance,
        defaults={'user': instance.user},
    )
    withdrawal.withdrawal_file.save(
        f"withdrawal_{instance.id}.pdf",
        ContentFile(buffer2.read()),
        save=True,
    )


@receiver(pre_save, sender=Transaction)
def record_edit_history(sender, instance, **kwargs):
    """Record which fields changed whenever a transaction is updated."""
    if instance._state.adding:
        return

    try:
        old_instance = sender.objects.get(pk=instance.pk)
    except sender.DoesNotExist:
        return

    edited_by = getattr(instance, 'last_edited_by', None)

    for field in WATCHED_FIELDS:
        old_value = getattr(old_instance, field, None)
        new_value = getattr(instance, field, None)

        if old_value != new_value:
            EditHistory.objects.create(
                transaction=instance,
                edited_by=edited_by,
                field_changed=field,
                old_value=str(old_value) if old_value is not None else '',
                new_value=str(new_value) if new_value is not None else '',
            )