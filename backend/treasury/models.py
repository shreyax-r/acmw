from django.db import models
from django.contrib.auth.models import User


class Transaction(models.Model):
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]
    TYPE_CHOICES = [
        ("CREDIT", "Credit"),
        ("DEBIT", "Debit"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    student_name = models.CharField(max_length=255, default="UNKNOWN")
    student_id = models.CharField(max_length=50, default="UNKNOWN")
    transaction_type = models.CharField(max_length=10, choices=TYPE_CHOICES, default="CREDIT")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)   # mapped from frontend 'purpose'
    purpose = models.CharField(max_length=255, blank=True)  # store purpose explicitly too
    event = models.CharField(max_length=255, blank=True, null=True)
    payer = models.CharField(max_length=255, blank=True, null=True)
    notes = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    approved = models.BooleanField(default=False)  # kept for backward compat

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Transaction {self.id} ({self.transaction_type}) by {self.user.username}"


class EditHistory(models.Model):
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE, related_name='edit_history')
    edited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    field_changed = models.CharField(max_length=100)
    old_value = models.TextField(blank=True, null=True)
    new_value = models.TextField(blank=True, null=True)
    edited_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Edit {self.id} on Transaction {self.transaction.id} by {self.edited_by.username if self.edited_by else 'Unknown'}"


class Receipt(models.Model):
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name='receipt')
    receipt_file = models.FileField(upload_to='receipts/',blank=True,null=True)   # was wrongly called pdf_file in signals
    generated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Receipt {self.id} for Transaction {self.transaction.id}"


class WithdrawalForm(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name='withdrawal_form')
    reason = models.TextField(blank=True)
    withdrawal_file = models.FileField(upload_to='withdrawals/', blank=True, null=True)  # was wrongly called pdf_file in signals
    submitted_at = models.DateTimeField(auto_now_add=True)
    approved = models.BooleanField(default=False)

    def __str__(self):
        return f"WithdrawalForm {self.id} by {self.user.username}"