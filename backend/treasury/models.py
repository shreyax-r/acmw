from django.db import models
from django.contrib.auth.models import User
from django.utils.timezone import now


class Transaction(models.Model):
    TRANSACTION_TYPES = [
        ('CREDIT', 'Credit'),
        ('DEBIT', 'Debit'),
    ]
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    purpose = models.CharField(max_length=255)
    event = models.CharField(max_length=255, blank=True, null=True)
    payer = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(default=now)
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="created_transactions"
    )
    updated_at = models.DateTimeField(auto_now=True)
    last_edited_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="treasury_edits"
    )
    notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.transaction_type} - {self.amount} ({self.event})"


class EditHistory(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name="edit_history")
    edited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    edited_at = models.DateTimeField(default=now)
    note = models.TextField(blank=True, null=True) 

    def __str__(self):
        return f"Edited by {self.edited_by} at {self.edited_at}"


class Receipt(models.Model):
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name="receipt")
    pdf_file = models.FileField(upload_to="receipts/", blank=True, null=True)
    generated_at = models.DateTimeField(default=now)
    last_modified = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Receipt for {self.transaction}"


class WithdrawalForm(models.Model):
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name="withdrawal_form")
    pdf_file = models.FileField(upload_to="withdrawals/", blank=True, null=True)
    generated_at = models.DateTimeField(default=now)
    last_modified = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Withdrawal Form for {self.transaction}"


