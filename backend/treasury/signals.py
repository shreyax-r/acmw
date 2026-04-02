from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.core.files.base import ContentFile
from django.utils.timezone import now
from io import BytesIO
from reportlab.pdfgen import canvas

from .models import Transaction, Receipt, WithdrawalForm, EditHistory

WATCHED_FIELDS = ['description', 'purpose', 'amount', 'status', 'transaction_type', 'event', 'payer', 'notes']


@receiver(post_save, sender=Transaction)
def create_receipt_and_withdrawal(sender, instance, created, **kwargs):
    """Auto-generate receipt and withdrawal PDFs when a transaction is first created."""
    if not created:
        return

    # ── Receipt PDF ──
    buffer = BytesIO()
    p = canvas.Canvas(buffer)
    p.setFont("Helvetica-Bold", 16)
    p.drawString(100, 800, f"Receipt — Transaction #{instance.id}")
    p.setFont("Helvetica", 12)
    p.drawString(100, 780, f"Student Name: {instance.student_name}")
    p.drawString(100, 760, f"Student ID:   {instance.student_id}")
    p.drawString(100, 740, f"Type:    {instance.transaction_type}")
    p.drawString(100, 720, f"Purpose: {instance.purpose or instance.description}")
    p.drawString(100, 700, f"Amount:  AED {instance.amount}")
    p.drawString(100, 680, f"Status:  {instance.status}")
    p.drawString(100, 660, f"Date:    {now().strftime('%Y-%m-%d %H:%M')}")
    if instance.event:
        p.drawString(100, 640, f"Event:   {instance.event}")
    if instance.payer:
        p.drawString(100, 620, f"Payer:   {instance.payer}")
    if instance.notes:
        p.drawString(100, 600, f"Notes:   {instance.notes}")
    p.showPage()
    p.save()
    buffer.seek(0)

    receipt, _ = Receipt.objects.get_or_create(transaction=instance)
    # FIX: was incorrectly using pdf_file — correct field name is receipt_file
    receipt.receipt_file.save(
        f"receipt_{instance.id}.pdf",
        ContentFile(buffer.read()),
        save=True,
    )

    # ── Withdrawal Form PDF ──
    buffer2 = BytesIO()
    p2 = canvas.Canvas(buffer2)
    p2.setFont("Helvetica-Bold", 16)
    p2.drawString(100, 800, f"Withdrawal Form — Transaction #{instance.id}")
    p2.setFont("Helvetica", 12)
    p2.drawString(100, 780, f"Student Name: {instance.student_name}")
    p2.drawString(100, 760, f"Student ID:   {instance.student_id}")
    p2.drawString(100, 740, f"Amount:  AED {instance.amount}")
    p2.drawString(100, 720, f"Purpose: {instance.purpose or instance.description}")
    p2.drawString(100, 700, f"Date:    {now().strftime('%Y-%m-%d %H:%M')}")
    #p2.drawString(100, 680, f"User:    {instance.user.get_full_name() or instance.user.username}")
    p2.showPage()
    p2.save()
    buffer2.seek(0)

    withdrawal, _ = WithdrawalForm.objects.get_or_create(
        transaction=instance,
        defaults={'user': instance.user},
    )
    # FIX: was incorrectly using pdf_file — correct field name is withdrawal_file
    withdrawal.withdrawal_file.save(
        f"withdrawal_{instance.id}.pdf",
        ContentFile(buffer2.read()),
        save=True,
    )


@receiver(pre_save, sender=Transaction)
def record_edit_history(sender, instance, **kwargs):
    """Record which fields changed whenever a transaction is updated."""
    if instance._state.adding:
        return  # skip on creation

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