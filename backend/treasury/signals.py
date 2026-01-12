from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.files import File
from django.conf import settings
import os

from .models import Transaction, Receipt, WithdrawalForm


@receiver(post_save, sender=Transaction)
def attach_receipt_pdf(sender, instance, created, **kwargs):
    if not created:
        return

    template_path = os.path.join(
        settings.BASE_DIR,
        "backend",
        "treasury",
        "pdf_templates",
        "receipt_template.pdf",
    )

    if not os.path.exists(template_path):
        return  # fail silently for now

    receipt, _ = Receipt.objects.get_or_create(transaction=instance)

    with open(template_path, "rb") as pdf:
        receipt.pdf_file.save(
            f"receipt_{instance.id}.pdf",
            File(pdf),
            save=True
        )
